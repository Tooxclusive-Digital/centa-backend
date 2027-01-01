import { sql, type SQL } from 'drizzle-orm';
import { heldBack } from 'src/modules/integrations/integration-keys';

/**
 * The questions CentaHR asks itself through the day. Each is a plain query
 * for things that should never exist, so an empty answer means it's fine.
 * What a company still has to do (late pay, unfiled tax) is on the Ops page,
 * not here: these are our own faults.
 *
 * A check returns one row per thing found:
 *   ref         what it is, the same on every run
 *   company_id  whose it is, or null when it's CentaHR's own
 *   label       how support would look it up. An employee number, never a
 *               name or an amount
 *   since       roughly when it went wrong
 *
 * Demo companies are left out by the caller. Keep each check to things that
 * need someone: one that is wrong on an ordinary day teaches people to
 * ignore the page. Companies choose whether payroll takes taxes, so pay
 * without them is not a fault.
 */
export type HealthGroup = 'plans' | 'pay' | 'people' | 'messages' | 'links';

export type HealthCheck = {
  key: string;
  group: HealthGroup;
  /** Reads as the problem: "Approved pay with no payslip". */
  title: string;
  /** What it means for the company or for CentaHR. */
  means: string;
  /** Where to start. */
  todo: string;
  query: SQL;
};

const DATE = sql.raw(`'FMDD Mon YYYY'`);

// Runs still on someone's desk can be half done; these have been agreed.
const AGREED = sql.raw(`('approved', 'completed')`);

export const HEALTH_CHECKS: HealthCheck[] = [
  // ── Plans ───────────────────────────────────────────────────────────
  {
    key: 'card-no-answer',
    group: 'plans',
    title: 'Card payments with no answer',
    means:
      "A company's card was charged for its plan and we never heard whether it went through, so it may have paid for nothing.",
    todo: "Find the payment's reference in Paystack, then open the company's billing page.",
    query: sql`
      SELECT p.id::text AS ref, p.company_id,
             'Payment ' || p.reference AS label, p.created_at AS since
      FROM billing_payments p
      WHERE p.status = 'pending' AND p.method = 'card'
        AND p.paid_with IS NOT NULL
        AND p.created_at < now() - interval '1 day'
    `,
  },
  {
    key: 'plan-past-end',
    group: 'plans',
    title: 'Plans still on after they ended',
    means:
      'The plan ran out and was neither renewed nor marked as owing, so the company is using it free and has not been told.',
    todo: "Check that Plan renewals is running, then the company's last payment.",
    query: sql`
      SELECT s.id::text AS ref, s.company_id,
             'Ended ' || to_char(s.current_period_end, ${DATE}) AS label,
             s.current_period_end AS since
      FROM company_subscriptions s
      WHERE s.status = 'active'
        AND s.current_period_end < now() - interval '2 days'
    `,
  },
  {
    key: 'plan-change-overdue',
    group: 'plans',
    title: 'Plan changes that never happened',
    means:
      'A change of plan was lined up for a date that has gone by, so the company is still on its old plan.',
    todo: 'Check that Plan renewals is running.',
    query: sql`
      SELECT s.id::text AS ref, s.company_id,
             'Due ' || to_char(s.next_change_at, ${DATE}) AS label,
             s.next_change_at AS since
      FROM company_subscriptions s
      WHERE s.next_change_at < now() - interval '2 days'
    `,
  },
  {
    key: 'company-no-plan',
    group: 'plans',
    title: 'Companies with no plan',
    means:
      'Signing up should have started a trial. Without one, nothing says what the company can use or when it pays.',
    todo: "Open the company's billing page, which starts one.",
    query: sql`
      SELECT c.id::text AS ref, c.id AS company_id,
             'No plan or trial' AS label, c.created_at AS since
      FROM companies c
      WHERE c.created_at < now() - interval '1 hour'
        AND NOT EXISTS (
          SELECT 1 FROM company_subscriptions s WHERE s.company_id = c.id
        )
    `,
  },
  {
    key: 'plan-credit-overspent',
    group: 'plans',
    title: 'More credit used than received',
    means:
      'The company has paid for its plan with more credit than it ever had.',
    todo: 'Compare the credit it was given with the payments that used it.',
    query: sql`
      SELECT c.id::text AS ref, c.id AS company_id,
             'Credit' AS label, used.last_at AS since
      FROM companies c
      JOIN LATERAL (
        SELECT COALESCE(sum(p.credit_ngn), 0) AS ngn, max(p.paid_at) AS last_at
        FROM billing_payments p
        WHERE p.company_id = c.id AND p.status = 'paid'
      ) used ON used.ngn > 0
      WHERE used.ngn * 100 > COALESCE((
        SELECT sum(b.amount_kobo) FROM billing_credits b
        WHERE b.company_id = c.id
      ), 0)
    `,
  },
  {
    key: 'plan-payment-no-receipt',
    group: 'plans',
    title: 'Plan payments with no receipt',
    means: 'The company paid but has no receipt number to show for it.',
    todo: "Open the payment on the company's billing page.",
    query: sql`
      SELECT p.id::text AS ref, p.company_id,
             'Payment ' || p.reference AS label, p.paid_at AS since
      FROM billing_payments p
      WHERE p.status = 'paid' AND p.receipt_number IS NULL
        AND p.updated_at < now() - interval '1 hour'
    `,
  },

  // ── Pay ─────────────────────────────────────────────────────────────
  {
    key: 'pay-no-payslip',
    group: 'pay',
    title: 'Approved pay with no payslip',
    means: "Someone's pay was agreed but they can't see or download a payslip.",
    todo: 'Open the pay run and look for the person.',
    query: sql`
      SELECT p.id::text AS ref, p.company_id,
             'Employee ' || e.employee_number || ', '
               || to_char(p.payroll_date, ${DATE}) AS label,
             p.updated_at AS since
      FROM payroll p
      JOIN employees e ON e.id = p.employee_id
      WHERE p.approval_status IN ${AGREED}
        AND p.updated_at < now() - interval '1 hour'
        AND NOT EXISTS (SELECT 1 FROM payslips s WHERE s.payroll_id = p.id)
    `,
  },
  {
    key: 'pay-below-zero',
    group: 'pay',
    title: 'Pay below zero',
    means: 'The deductions came to more than the person earned.',
    todo: "Open the pay run and check the person's deductions and repayments.",
    query: sql`
      SELECT p.id::text AS ref, p.company_id,
             'Employee ' || e.employee_number || ', '
               || to_char(p.payroll_date, ${DATE}) AS label,
             p.created_at AS since
      FROM payroll p
      JOIN employees e ON e.id = p.employee_id
      WHERE p.net_salary < 0
    `,
  },
  {
    key: 'pay-year-to-date',
    group: 'pay',
    title: 'Pay that the year so far gets wrong',
    means:
      'The pay is missing from the running total for the year, in it twice, or there with a different figure. Payslips and tax reports use that total.',
    todo: 'Compare the pay run with the year-to-date figures on the payslip.',
    query: sql`
      SELECT p.id::text AS ref, p.company_id,
             'Employee ' || e.employee_number || ', '
               || to_char(p.payroll_date, ${DATE}) AS label,
             p.updated_at AS since
      FROM payroll p
      JOIN employees e ON e.id = p.employee_id
      LEFT JOIN LATERAL (
        SELECT count(*) AS times, max(y.net_salary) AS net,
               max(y.gross_salary) AS gross, max(y.paye) AS paye
        FROM payroll_ytd y WHERE y.payroll_id = p.id
      ) y ON true
      WHERE p.approval_status IN ${AGREED}
        AND p.updated_at < now() - interval '1 hour'
        AND (
          y.times <> 1
          OR y.net IS DISTINCT FROM p.net_salary
          OR y.gross IS DISTINCT FROM p.gross_salary
          OR y.paye IS DISTINCT FROM p.paye_tax
        )
    `,
  },
  {
    key: 'pay-run-split',
    group: 'pay',
    title: 'Pay runs half one thing, half another',
    means:
      'Some people in the run are approved or paid and others are not. A run moves as one, so a change stopped part way.',
    todo: 'Open the pay run and compare the people in it.',
    // Older ones are history: nobody can act on a run that was paid and
    // closed by hand months ago.
    query: sql`
      SELECT p.payroll_run_id::text AS ref,
             min(p.company_id::text)::uuid AS company_id,
             'Pay run ' || to_char(max(p.payroll_date), ${DATE}) AS label,
             max(p.updated_at) AS since
      FROM payroll p
      WHERE p.payroll_date > now() - interval '90 days'
      GROUP BY p.payroll_run_id
      HAVING max(p.updated_at) < now() - interval '1 hour'
         AND (count(DISTINCT p.payment_status) > 1
              OR count(DISTINCT p.approval_status) > 1)
    `,
  },
  {
    key: 'advance-repayments',
    group: 'pay',
    title: "Salary advances that don't add up",
    means:
      'What an advance says was repaid is not what was taken from pay, or is more than was lent.',
    todo: "Compare the advance's repayments with what it says was repaid.",
    query: sql`
      SELECT a.id::text AS ref, a.company_id,
             'Advance ' || a.loan_number AS label,
             COALESCE(r.last_at, a.created_at) AS since
      FROM salary_advance a
      LEFT JOIN LATERAL (
        SELECT sum(x.amount_paid) AS total, max(x.paid_at) AS last_at
        FROM repayments x WHERE x.loan_id = a.id
      ) r ON true
      WHERE COALESCE(r.last_at, a.created_at) < now() - interval '1 hour'
        AND (a.total_paid <> COALESCE(r.total, 0) OR a.total_paid > a.amount)
    `,
  },
  {
    key: 'pay-schedule-empty',
    group: 'pay',
    title: 'Pay schedules with no dates left',
    means:
      'The schedule has no pay date still to come, so the next pay run has nothing to go by.',
    todo: 'Check that Pay dates is running.',
    query: sql`
      SELECT s.id::text AS ref, s.company_id,
             initcap(s.pay_frequency) || ' pay' AS label,
             s.updated_at AS since
      FROM pay_schedules s
      WHERE s.is_deleted IS NOT TRUE
        AND s.created_at < now() - interval '2 days'
        AND NOT EXISTS (
          SELECT 1 FROM jsonb_array_elements_text(
            CASE WHEN jsonb_typeof(s.pay_schedule) = 'array'
                 THEN s.pay_schedule ELSE '[]'::jsonb END
          ) d
          WHERE left(d, 10) >= to_char(now(), 'YYYY-MM-DD')
        )
    `,
  },

  // ── People and leave ────────────────────────────────────────────────
  {
    key: 'leave-balance-wrong',
    group: 'people',
    title: "Leave balances that don't add up",
    means:
      'What someone has left is not what they were given less what they took.',
    todo: "Open the person's leave and compare the three figures.",
    query: sql`
      SELECT b.id::text AS ref, b.company_id,
             'Employee ' || e.employee_number || ', ' || t.name || ' '
               || b.year AS label,
             b.updated_at AS since
      FROM leave_balances b
      JOIN employees e ON e.id = b.employee_id
      JOIN leave_types t ON t.id = b.leave_type_id
      WHERE b.balance <> b.entitlement - b.used
    `,
  },
  {
    key: 'leave-not-given',
    group: 'people',
    title: 'Staff without their leave for the year',
    means:
      "They should have leave under the company's policy and have none, so they can't ask for any.",
    todo: 'Check that Leave balances set up is running.',
    // Leave earned monthly starts at nothing, and leave for one gender needs
    // the profile filled in, so neither is looked at.
    query: sql`
      SELECT e.id::text || ':' || p.leave_type_id::text AS ref, e.company_id,
             'Employee ' || e.employee_number || ', ' || t.name AS label,
             GREATEST(e.created_at, p.created_at, date_trunc('year', now()))
               AS since
      FROM employees e
      JOIN leave_policies p ON p.company_id = e.company_id
      JOIN leave_types t ON t.id = p.leave_type_id
      WHERE e.employment_status IN ('active', 'probation', 'on_leave')
        AND p.accrual_enabled IS FALSE
        AND (p.only_confirmed_employees IS NOT TRUE OR e.confirmed)
        AND COALESCE(p.gender_eligibility, 'any') IN ('', 'any')
        AND GREATEST(e.created_at, e.updated_at, p.updated_at,
                     date_trunc('year', now())) < now() - interval '2 days'
        AND NOT EXISTS (
          SELECT 1 FROM leave_balances b
          WHERE b.employee_id = e.id AND b.leave_type_id = p.leave_type_id
            AND b.year = extract(year FROM now())
        )
    `,
  },
  {
    key: 'leaver-still-on',
    group: 'people',
    title: 'Leavers not marked as left',
    means:
      'Their last day has gone by and they can still sign in, and would still be paid.',
    todo: 'Check that Leavers is running, then open their offboarding.',
    query: sql`
      SELECT t.id::text AS ref, t.company_id,
             'Employee ' || e.employee_number || ', last day '
               || left(t.termination_date, 10) AS label,
             t.started_at AS since
      FROM termination_sessions t
      JOIN employees e ON e.id = t.employee_id
      WHERE t.applied_at IS NULL
        AND t.status IN ('in_progress', 'completed')
        AND left(t.termination_date, 10)
              < to_char(now() - interval '2 days', 'YYYY-MM-DD')
    `,
  },

  // ── Messages ────────────────────────────────────────────────────────
  {
    key: 'notification-not-sent',
    group: 'messages',
    title: 'Reminder emails that were not sent',
    means:
      'People were not told about a goal, review or announcement in the last week.',
    todo: 'Look for notif.delivery.failed in the logs to see why.',
    query: sql`
      SELECT n.id::text AS ref, n.company_id,
             initcap(replace(n.event_type, '_', ' ')) || ', '
               || to_char(n.created_at, ${DATE}) AS label,
             n.created_at AS since
      FROM notification_events n
      WHERE n.created_at > now() - interval '7 days'
        AND (n.status = 'failed'
             OR (n.status = 'queued' AND n.created_at < now() - interval '1 day'))
    `,
  },

  // ── Connections ─────────────────────────────────────────────────────
  {
    key: 'salescenta-not-sent',
    group: 'links',
    title: 'Changes SalesCenta never got',
    means:
      'A change to a member of staff did not reach SalesCenta, so their access there may be wrong.',
    todo: "Open the company's SalesCenta connection, which says what was refused.",
    query: sql`
      SELECT o.id::text AS ref, o.company_id,
             initcap(replace(o.kind, '_', ' ')) AS label, o.created_at AS since
      FROM integration_outbox o
      WHERE o.created_at > now() - interval '30 days'
        AND (o.status = 'failed'
             OR (o.status = 'pending'
                 AND o.created_at < now() - interval '1 day'))
    `,
  },
  {
    key: 'connection-failing',
    group: 'links',
    title: 'Connections that stopped working',
    means:
      'A calendar, Slack or SalesCenta connection says it is on but has failed since it last worked.',
    todo: 'The error says whether it is ours to fix or the company has to connect it again.',
    // One held back as "Coming soon" is off on purpose, whoever connected it
    // before. Read on each run, once .env has been loaded.
    get query() {
      const off = heldBack(process.env.INTEGRATIONS_COMING_SOON).join(',');
      return sql`
      SELECT i.id::text AS ref, i.company_id,
             initcap(replace(i.provider, '_', ' '))
               || COALESCE(': ' || left(i.last_error, 120), '') AS label,
             COALESCE(i.last_synced_at, i.connected_at) AS since
      FROM integration_connections i
      WHERE i.status = 'active'
        AND i.last_error_at > COALESCE(i.last_synced_at, i.connected_at)
        AND COALESCE(i.last_synced_at, i.connected_at) < now() - interval '1 day'
        AND i.provider <> ALL (string_to_array(${off}, ','))
    `;
    },
  },
];
