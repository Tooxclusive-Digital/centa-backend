// src/payroll/hot-queries.ts
import { Pool, QueryConfig } from 'pg';

type Row = Record<string, any>;

export type HotRunCache = {
  deductionsByEmp: Map<string, Row[]>;
  bonusesByEmp: Map<string, Row[]>;
  adjustmentsByEmp: Map<string, Row[]>;
  expensesByEmp: Map<string, Row[]>;
  payGroupById: Map<string, Row>;
  groupAllowByPg: Map<string, Row[]>;
};

function chunk<T>(arr: T[], size: number): T[][] {
  if (size <= 0) return [arr];
  const out: T[][] = [];
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size));
  return out;
}

export class HotQueries {
  constructor(private pool: Pool) {}

  private runCache?: HotRunCache;

  setRunCache(cache: HotRunCache) {
    this.runCache = cache;
  }

  clearRunCache() {
    this.runCache = undefined;
  }

  // -------------------------
  // Single-employee queries
  // -------------------------

  async activeDeductions(empId: string, payDate: string) {
    const cached = this.runCache?.deductionsByEmp?.get(empId);
    if (cached) return cached;

    const query: QueryConfig = {
      name: 'active_deductions_v1',
      text: `
        select *
        from employee_deductions
        where employee_id = $1
          and is_active = true
          and start_date <= $2
          and (end_date >= $2 or end_date is null)
      `,
      values: [empId, payDate],
    };

    const { rows } = await this.pool.query(query);
    return rows;
  }

  async bonusesToPay(
    empId: string,
    startISO: string,
    endISOExclusive: string,
    payrollDate: string,
  ) {
    const cached = this.runCache?.bonusesByEmp?.get(empId);
    if (cached) return cached;

    return this.bonusesToPayForMany(
      [empId],
      startISO,
      endISOExclusive,
      payrollDate,
    );
  }

  async payGroupById(payGroupId: string) {
    const cached = this.runCache?.payGroupById?.get(payGroupId);
    if (cached) return cached;

    const query: QueryConfig = {
      name: 'pay_group_by_id_v1',
      text: `
        select *
        from pay_groups
        where id = $1
        limit 1
      `,
      values: [payGroupId],
    };

    const { rows } = await this.pool.query(query);
    return rows[0] ?? null;
  }

  async groupAllowances(payGroupId: string) {
    const cached = this.runCache?.groupAllowByPg?.get(payGroupId);
    if (cached) return cached;

    const query: QueryConfig = {
      name: 'group_allowances_v1',
      text: `
        select
          allowance_type as type,
          value_type     as "valueType",
          percentage     as pct,
          fixed_amount   as fixed,
          pay_group_id
        from pay_group_allowances
        where pay_group_id = $1
      `,
      values: [payGroupId],
    };

    const { rows } = await this.pool.query(query);
    return rows;
  }

  async adjustmentsByDate(
    companyId: string,
    empId: string,
    payrollDate: string,
  ) {
    const cached = this.runCache?.adjustmentsByEmp?.get(empId);
    if (cached) return cached;

    const query: QueryConfig = {
      name: 'adjustments_by_date_v1',
      text: `
        select *
        from payroll_adjustments
        where company_id   = $1
          and employee_id  = $2
          and payroll_date = $3
      `,
      values: [companyId, empId, payrollDate],
    };

    const { rows } = await this.pool.query(query);
    return rows;
  }

  async claimsToPay(empId: string, sentBefore: string, payrollDate: string) {
    const cached = this.runCache?.expensesByEmp?.get(empId);
    if (cached) return cached;

    return this.claimsToPayForMany([empId], sentBefore, payrollDate);
  }

  async employeeName(empId: string) {
    const query: QueryConfig = {
      name: 'employee_name_v1',
      text: `
        select first_name as "firstName", last_name as "lastName"
        from employees
        where id = $1
        limit 1
      `,
      values: [empId],
    };

    const { rows } = await this.pool.query(query);
    return rows[0] as { firstName: string; lastName: string } | undefined;
  }

  // -------------------------
  // Batch (“…ForMany”) queries
  // -------------------------

  async activeDeductionsForMany(
    empIds: string[],
    payDate: string,
  ): Promise<Row[]> {
    if (empIds.length === 0) return [];
    const chunks = chunk(empIds, 10_000);
    const out: Row[] = [];

    for (const part of chunks) {
      const q: QueryConfig = {
        name: 'active_deductions_many_v1',
        text: `
          select *
          from employee_deductions
          where employee_id = any($1::uuid[])
            and is_active = true
            and start_date <= $2
            and (end_date >= $2 or end_date is null)
        `,
        values: [part, payDate],
      };

      const { rows } = await this.pool.query(q);
      out.push(...rows);
    }

    return out;
  }

  /**
   * The bonuses a run on this date pays: active, dated before the end of its
   * month, and not in another run. One added after its own month was run is
   * paid in the next run. Those from before that rule (carry_over is false)
   * are only ever paid in their own month.
   */
  async bonusesToPayForMany(
    empIds: string[],
    startISO: string,
    endISOExclusive: string,
    payrollDate: string,
  ): Promise<Row[]> {
    if (empIds.length === 0) return [];
    const chunks = chunk(empIds, 10_000);
    const out: Row[] = [];

    for (const part of chunks) {
      const q: QueryConfig = {
        name: 'bonuses_to_pay_many_v1',
        text: `
          select b.*
          from payroll_bonuses b
          where b.employee_id = any($1::uuid[])
            and b.status = 'active'
            and b.effective_date < $3
            and (b.carry_over or b.effective_date >= $2)
            and not exists (
              select 1
              from payroll p
              where p.employee_id = b.employee_id
                and (
                  (p.payroll_date <> $4::date
                    and p.bonus_items @> jsonb_build_array(
                      jsonb_build_object('id', b.id)))
                  or (p.payroll_date = $4::date and p.payment_status = 'paid')
                )
            )
          order by b.effective_date, b.id
        `,
        values: [part, startISO, endISOExclusive, payrollDate],
      };

      const { rows } = await this.pool.query(q);
      out.push(...rows);
    }

    return out;
  }

  async payGroupsByIds(payGroupIds: string[]): Promise<Row[]> {
    if (payGroupIds.length === 0) return [];
    const chunks = chunk(payGroupIds, 10_000);
    const out: Row[] = [];

    for (const part of chunks) {
      const q: QueryConfig = {
        name: 'pay_groups_many_v1',
        text: `
          select *
          from pay_groups
          where id = any($1::uuid[])
        `,
        values: [part],
      };

      const { rows } = await this.pool.query(q);
      out.push(...rows);
    }

    return out;
  }

  async groupAllowancesForPayGroups(payGroupIds: string[]): Promise<Row[]> {
    if (payGroupIds.length === 0) return [];
    const chunks = chunk(payGroupIds, 10_000);
    const out: Row[] = [];

    for (const part of chunks) {
      const q: QueryConfig = {
        name: 'group_allowances_many_v1',
        text: `
          select
            allowance_type as type,
            value_type     as "valueType",
            percentage     as pct,
            fixed_amount   as fixed,
            pay_group_id
          from pay_group_allowances
          where pay_group_id = any($1::uuid[])
        `,
        values: [part],
      };

      const { rows } = await this.pool.query(q);
      out.push(...rows);
    }

    return out;
  }

  async adjustmentsByDateForMany(
    companyId: string,
    empIds: string[],
    payrollDate: string,
  ): Promise<Row[]> {
    if (empIds.length === 0) return [];
    const chunks = chunk(empIds, 10_000);
    const out: Row[] = [];

    for (const part of chunks) {
      const q: QueryConfig = {
        name: 'adjustments_by_date_many_v1',
        text: `
          select *
          from payroll_adjustments
          where company_id   = $1
            and employee_id  = any($2::uuid[])
            and payroll_date = $3
        `,
        values: [companyId, part, payrollDate],
      };

      const { rows } = await this.pool.query(q);
      out.push(...rows);
    }

    return out;
  }

  /**
   * The claims a run on this date pays: approved ("pending"), sent before the
   * end of its month, however long ago. One approved after its own month was
   * run is paid in the next run.
   *
   * A claim is only marked paid when its run is, so two runs can be open at
   * once. One that's already in another run is left out, or it would be paid
   * twice. Nothing is added to a run that's been paid.
   */
  async claimsToPayForMany(
    empIds: string[],
    sentBefore: string,
    payrollDate: string,
  ): Promise<Row[]> {
    if (empIds.length === 0) return [];
    const chunks = chunk(empIds, 10_000);
    const out: Row[] = [];

    for (const part of chunks) {
      const q: QueryConfig = {
        name: 'claims_to_pay_many_v1',
        text: `
          select e.id, e.category, e.amount, e.employee_id
          from expenses e
          where e.employee_id  = any($1::uuid[])
            and e.status       = 'pending'
            and e.deleted_at   is null
            and e.submitted_at < $2::timestamptz
            and not exists (
              select 1
              from payroll p
              where p.employee_id = e.employee_id
                and (
                  (p.payroll_date <> $3::date
                    and p.reimbursements @> jsonb_build_array(
                      jsonb_build_object('id', e.id)))
                  or (p.payroll_date = $3::date and p.payment_status = 'paid')
                )
            )
          order by e.submitted_at, e.id
        `,
        values: [part, sentBefore, payrollDate],
      };

      const { rows } = await this.pool.query(q);
      out.push(...rows);
    }

    return out;
  }
}
