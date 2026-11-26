import { Inject, Injectable } from '@nestjs/common';
import { aliasedTable, and, asc, eq, inArray } from 'drizzle-orm';
import { Workbook } from 'exceljs';

import { DRIZZLE } from 'src/drizzle/drizzle.module';
import { companyRoles, users } from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from 'src/modules/audit/audit.service';
import { payGroups } from 'src/modules/payroll/schema/pay-groups.schema';
import type { User } from 'src/common/types/user.type';

import {
  companyLocations,
  costCenters,
  departments,
  employees,
  jobRoles,
} from '../schema';
import { statusesFor, type EmployeeListScope } from './employment-status';

/**
 * The employee directory as a spreadsheet. Column names match the bulk
 * upload's where they overlap. No pay or bank details: payroll has its
 * own reports for those.
 */
@Injectable()
export class EmployeesExportService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly audit: AuditService,
  ) {}

  async workbook(user: User, scope: EmployeeListScope) {
    const manager = aliasedTable(employees, 'manager');
    const rows = await this.db
      .select({
        employeeNumber: employees.employeeNumber,
        firstName: employees.firstName,
        lastName: employees.lastName,
        email: employees.email,
        department: departments.name,
        jobRole: jobRoles.title,
        location: companyLocations.name,
        payGroup: payGroups.name,
        costCenter: costCenters.name,
        status: employees.employmentStatus,
        startDate: employees.employmentStartDate,
        confirmed: employees.confirmed,
        probationEndDate: employees.probationEndDate,
        endDate: employees.employmentEndDate,
        role: companyRoles.name,
        managerFirstName: manager.firstName,
        managerLastName: manager.lastName,
        managerEmail: manager.email,
      })
      .from(employees)
      .leftJoin(users, eq(users.id, employees.userId))
      .leftJoin(companyRoles, eq(companyRoles.id, users.companyRoleId))
      .leftJoin(departments, eq(departments.id, employees.departmentId))
      .leftJoin(jobRoles, eq(jobRoles.id, employees.jobRoleId))
      .leftJoin(companyLocations, eq(companyLocations.id, employees.locationId))
      .leftJoin(payGroups, eq(payGroups.id, employees.payGroupId))
      .leftJoin(costCenters, eq(costCenters.id, employees.costCenterId))
      .leftJoin(manager, eq(manager.id, employees.managerId))
      .where(
        and(
          eq(employees.companyId, user.companyId),
          inArray(employees.employmentStatus, statusesFor(scope)),
        ),
      )
      .orderBy(asc(employees.firstName), asc(employees.lastName));

    const wb = new Workbook();
    const sheet = wb.addWorksheet('Employees');
    sheet.columns = [
      { header: 'Employee Number', key: 'employeeNumber', width: 18 },
      { header: 'First Name', key: 'firstName', width: 18 },
      { header: 'Last Name', key: 'lastName', width: 18 },
      { header: 'Email', key: 'email', width: 32 },
      { header: 'Department', key: 'department', width: 20 },
      { header: 'Job Role', key: 'jobRole', width: 24 },
      { header: 'Location', key: 'location', width: 20 },
      { header: 'Pay Group', key: 'payGroup', width: 18 },
      { header: 'Cost Center', key: 'costCenter', width: 18 },
      { header: 'Employment Status', key: 'status', width: 18 },
      { header: 'Effective Date', key: 'startDate', width: 14 },
      { header: 'Confirmed', key: 'confirmed', width: 11 },
      { header: 'Probation End Date', key: 'probationEndDate', width: 18 },
      { header: 'End Date', key: 'endDate', width: 14 },
      { header: 'Role', key: 'role', width: 18 },
      { header: 'Manager', key: 'manager', width: 24 },
      { header: 'Manager Email', key: 'managerEmail', width: 32 },
    ];
    sheet.getRow(1).font = { bold: true };
    sheet.views = [{ state: 'frozen', ySplit: 1 }];

    const label = (value: string | null) =>
      value
        ? value.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase())
        : '';
    for (const r of rows) {
      sheet.addRow({
        ...r,
        status: label(r.status),
        role: label(r.role),
        startDate: r.startDate?.slice(0, 10) ?? '',
        probationEndDate: r.probationEndDate?.slice(0, 10) ?? '',
        endDate: r.endDate ? r.endDate.toISOString().slice(0, 10) : '',
        confirmed: r.confirmed ? 'Yes' : 'No',
        manager: r.managerFirstName
          ? `${r.managerFirstName} ${r.managerLastName ?? ''}`.trim()
          : '',
        managerEmail: r.managerEmail ?? '',
      });
    }
    sheet.autoFilter = {
      from: 'A1',
      to: { row: 1, column: sheet.columns.length },
    };

    // A copy of the staff list leaving the system is worth a trace.
    await this.audit.logAction({
      action: 'export',
      entity: 'employees',
      userId: user.id,
      details: `Exported ${rows.length} employees (${scope})`,
      changes: { scope, count: rows.length },
    });

    return { workbook: wb, count: rows.length };
  }
}
