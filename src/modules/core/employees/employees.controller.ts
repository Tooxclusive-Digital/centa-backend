import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseInterceptors,
  UseGuards,
  SetMetadata,
  Ip,
  Res,
  Query,
} from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { PermissionsService } from 'src/modules/auth/permissions/permissions.service';
import { Audit } from 'src/modules/audit/audit.decorator';
import { AuditInterceptor } from 'src/modules/audit/audit.interceptor';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';
import { CreateEmployeeCoreDto } from './dto/create-employee-core.dto';
import { FastifyReply } from 'fastify';
import { FileParseInterceptor } from 'src/common/interceptor/file-parse.interceptor';
import { SearchEmployeesDto } from './dto/search-employees.dto';
import { CreateEmployeeMultiDetailsDto } from './dto/create-employee-multi-details.dto';
import { EmployeeProfileDto } from './dto/update-employee-details.dto';
import { EmployeesBulkImportWriteService } from './employees-bulk-import-write.service';
import { MAX_IMPORT_ROWS } from './employee-import-fields';
import { EmployeeImportDto } from './dto/employee-import.dto';
import { EmployeesExportService } from './employees-export.service';
import { parseListScope } from './employment-status';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import { EmployeeDocumentsService } from './documents/employee-documents.service';
import { UploadEmployeeDocumentDto } from './documents/upload-employee-document.dto';

@UseInterceptors(AuditInterceptor)
@Controller('employees')
export class EmployeesController extends BaseController {
  constructor(
    private readonly employeesService: EmployeesService,
    private readonly permissionsService: PermissionsService,
    private readonly employeesBulk: EmployeesBulkImportWriteService,
    private readonly teamScope: TeamScopeService,
    private readonly employeesExport: EmployeesExportService,
    private readonly employeeDocuments: EmployeeDocumentsService,
  ) {
    super();
  }

  @Get('template')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.download_template'])
  async downloadTemplate(
    @CurrentUser() user: User,
    @Res() reply: FastifyReply,
  ) {
    const workbook = await this.employeesService.buildTemplateWorkbook(
      user.companyId,
    );
    const buffer = await workbook.xlsx.writeBuffer();
    reply
      .header(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      )
      .header(
        'Content-Disposition',
        'attachment; filename="employee_bulk_template.xlsx"',
      )
      .send(buffer);
  }

  /** The staff list as a spreadsheet. `status`: current (default), former or all. */
  @Get('export')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.read_all'])
  async exportEmployees(
    @CurrentUser() user: User,
    @Res() reply: FastifyReply,
    @Query('status') status?: string,
  ) {
    const scope = parseListScope(status);
    const { workbook } = await this.employeesExport.workbook(user, scope);
    const buffer = await workbook.xlsx.writeBuffer();
    const date = new Date().toISOString().slice(0, 10);
    reply
      .header(
        'Content-Type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      )
      .header(
        'Content-Disposition',
        `attachment; filename="employees-${scope}-${date}.xlsx"`,
      )
      .send(buffer);
  }

  /** A whole file at once: its rows import as they are, headers matched loosely. */
  @Post('bulk')
  @UseGuards(JwtAuthGuard)
  @Audit({ action: 'Bulk Create', entity: 'Employee' })
  @SetMetadata('permissions', ['employees.bulk_create'])
  @UseInterceptors(
    FileParseInterceptor({ field: 'file', maxRows: MAX_IMPORT_ROWS }),
  )
  async bulkCreate(@Body() rows: any[], @CurrentUser() user: User) {
    return this.employeesBulk.bulkCreate(user, rows);
  }

  /** Step 1 of an upload: the file's headers and rows, for matching its columns. */
  @Post('bulk/read')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.bulk_create'])
  @UseInterceptors(
    FileParseInterceptor({ field: 'file', maxRows: MAX_IMPORT_ROWS }),
  )
  readUpload(@Body() rows: Record<string, unknown>[]) {
    const headers: string[] = [];
    for (const row of rows) {
      for (const header of Object.keys(row)) {
        if (header && !headers.includes(header)) headers.push(header);
      }
    }
    return { headers, rows };
  }

  /** Step 2: what importing these rows would do, saving nothing. */
  @Post('bulk/check')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.bulk_create'])
  checkUpload(@Body() body: EmployeeImportDto, @CurrentUser() user: User) {
    return this.employeesBulk.check(user, body.rows, body.choices);
  }

  /** Step 3: import the rows that can be, as checked. */
  @Post('bulk/import')
  @UseGuards(JwtAuthGuard)
  @Audit({ action: 'Bulk Create', entity: 'Employee' })
  @SetMetadata('permissions', ['employees.bulk_create'])
  importUpload(@Body() body: EmployeeImportDto, @CurrentUser() user: User) {
    return this.employeesBulk.bulkCreate(user, body.rows, body.choices);
  }

  @Post('generate-id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.generate_id'])
  async createEmployeeNumber(@CurrentUser() user: User) {
    return this.employeesService.createEmployeeNumber(user.companyId);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.manage'])
  @Audit({
    action: 'Create',
    entity: 'Employee',
    getEntityId: (req) => req.params.id,
  })
  create(
    @Body() createEmployeeDto: CreateEmployeeCoreDto,
    @CurrentUser() user: User,
  ) {
    return this.employeesService.create(createEmployeeDto, user);
  }

  @Post('multi/:employeeId?')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.manage'])
  @Audit({
    action: 'Create',
    entity: 'Employee',
    getEntityId: (req) => req.params.id,
  })
  createEmployee(
    @Body() createEmployeeDto: CreateEmployeeMultiDetailsDto,
    @CurrentUser() user: User,
    @Param('employeeId') employeeId: string,
  ) {
    return this.employeesService.createEmployee(
      createEmployeeDto,
      user,
      employeeId,
    );
  }

  @Get('')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.read_all'])
  findAllEmployees(@CurrentUser() user: User) {
    return this.employeesService.findAllEmployees(user.companyId);
  }

  /** `status`: current (default), former or all. */
  @Get('all')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.read_all'])
  findAllCompanyEmployees(
    @CurrentUser() user: User,
    @Query('status') status?: string,
  ) {
    return this.employeesService.findAllEmployees(
      user.companyId,
      parseListScope(status),
    );
  }

  /** Current staff whose record isn't complete, and what each is missing. */
  @Get('missing-details')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.read_all'])
  findMissingDetails(@CurrentUser() user: User) {
    return this.employeesService.findMissingDetails(user.companyId);
  }

  // Names and employee numbers for pickers, which staff use too.
  @Get('all/summary')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.read_self'])
  // `scope=team`: only you and the people under you (HR still gets everyone).
  async findAllCompanyEmployeesSummary(
    @CurrentUser() user: User,
    @Query('search') search?: string,
    @Query('scope') scope?: string,
  ) {
    return this.employeesService.findAllCompanyEmployeesSummary(
      user.companyId,
      search,
      scope === 'team'
        ? await this.teamScope.visibleEmployeeIds(user, 'performance')
        : null,
    );
  }

  @Get('employee-active')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.read_self'])
  getActiveEmployees(@CurrentUser() user: User) {
    return this.employeesService.getEmployeeByUserId(user.id);
  }

  @Get('employee/salary/:employeeId')
  @UseGuards(JwtAuthGuard)
  async getEmployeeSalary(
    @CurrentUser() user: User,
    @Param('employeeId') employeeId: string,
  ) {
    await this.permissionsService.assertEmployeeAccess(user, employeeId, {
      self: 'employees.read_self',
      any: 'employees.read_full',
    });
    return this.employeesService.employeeSalaryDetails(user, employeeId);
  }

  @Get('employee/finance/:employeeId')
  @UseGuards(JwtAuthGuard)
  async employeeFinanceDetails(
    @CurrentUser() user: User,
    @Param('employeeId') employeeId: string,
  ) {
    await this.permissionsService.assertEmployeeAccess(user, employeeId, {
      self: 'employees.read_self',
      any: 'employees.read_full',
    });
    return this.employeesService.employeeFinanceDetails(employeeId);
  }

  // @Get(':id/full')
  // @UseGuards(JwtAuthGuard)
  // @SetMetadata('permissions', ['employees.read_full'])
  // findAll(@CurrentUser() user: User, @Param('id') id: string) {
  //   return this.employeesService.findAll(id, user.companyId);
  // }

  // ---- Documents on the employee's record, such as contracts and IDs ----

  @Get(':id/documents')
  @UseGuards(JwtAuthGuard)
  async listDocuments(@Param('id') id: string, @CurrentUser() user: User) {
    await this.permissionsService.assertEmployeeAccess(user, id, {
      self: 'employees.read_self',
      any: 'employees.read_full',
    });
    return this.employeeDocuments.list(id);
  }

  @Get(':id/documents/:documentId/link')
  @UseGuards(JwtAuthGuard)
  async documentLink(
    @Param('id') id: string,
    @Param('documentId') documentId: string,
    @CurrentUser() user: User,
  ) {
    await this.permissionsService.assertEmployeeAccess(user, id, {
      self: 'employees.read_self',
      any: 'employees.read_full',
    });
    return this.employeeDocuments.link(id, documentId);
  }

  @Post(':id/documents')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.manage'])
  async uploadDocument(
    @Param('id') id: string,
    @Body() dto: UploadEmployeeDocumentDto,
    @CurrentUser() user: User,
  ) {
    await this.permissionsService.assertEmployeeAccess(user, id, {
      self: 'employees.manage',
      any: 'employees.manage',
    });
    return this.employeeDocuments.upload(user.companyId, id, dto);
  }

  @Delete(':id/documents/:documentId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.manage'])
  async deleteDocument(
    @Param('id') id: string,
    @Param('documentId') documentId: string,
    @CurrentUser() user: User,
  ) {
    await this.permissionsService.assertEmployeeAccess(user, id, {
      self: 'employees.manage',
      any: 'employees.manage',
    });
    return this.employeeDocuments.remove(id, documentId);
  }

  @Get(':id/full')
  @UseGuards(JwtAuthGuard)
  async getEmployeeFull(
    @Param('id') id: string,
    @CurrentUser() user: User,
    @Query('sections') sectionsCsv = 'core',
    @Query('month') month?: string,
  ) {
    await this.permissionsService.assertEmployeeAccess(user, id, {
      self: 'employees.read_self',
      any: 'employees.read_full',
    });

    const sections = new Set(
      (sectionsCsv || 'core')
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    ) as Set<
      | 'core'
      | 'profile'
      | 'history'
      | 'dependents'
      | 'certifications'
      | 'compensation'
      | 'finance'
      | 'leave'
      | 'attendance'
      | 'payslip'
    >;

    const data = await this.employeesService.findBySections(
      id,
      user.companyId,
      sections,
      month,
    );

    return { status: 'success', data };
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.read_one'])
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.employeesService.findOne(id, user.companyId);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.manage'])
  update(
    @Param('id') id: string,
    @Body() dto: EmployeeProfileDto,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    return this.employeesService.update(id, user.companyId, dto, user.id, ip);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.manage'])
  @Audit({
    action: 'Delete',
    entity: 'Employee',
    getEntityId: (req) => req.params.id,
  })
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.employeesService.remove(id, user.companyId);
  }

  @Get('company-managers/all')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.read_all'])
  findAllManagers(@CurrentUser() user: User) {
    return this.employeesService.getManagers(user.companyId);
  }

  @Patch('assign-manager/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.assign_manager'])
  @Audit({
    action: 'Update',
    entity: 'Employee',
    getEntityId: (req) => req.params.id,
  })
  updateManagerId(
    @Param('id') id: string,
    @Body('managerId') managerId: string,
    @CurrentUser() user: User,
  ) {
    return this.employeesService.assignManager(id, managerId, user.companyId);
  }

  @Patch('remove-manager/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.assign_manager'])
  @Audit({
    action: 'Update',
    entity: 'Employee',
    getEntityId: (req) => req.params.id,
  })
  removeManagerId(@Param('id') id: string, @CurrentUser() user: User) {
    return this.employeesService.removeManager(id, user.companyId);
  }

  @Get('fallback-managers')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.fallback_managers'])
  async getFallbackManagers(@CurrentUser() user: User) {
    return this.employeesService.findFallbackManagers(user.companyId);
  }

  @Get('search')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['employees.search'])
  search(@Query() params: SearchEmployeesDto, @CurrentUser() user: User) {
    return this.employeesService.search(params, user.companyId);
  }

  @Get('employee-card/:employeeId')
  @UseGuards(JwtAuthGuard)
  async getEmployeeCard(
    @CurrentUser() user: User,
    @Param('employeeId') employeeId: string,
  ) {
    return this.employeesService.getEmployeeCard(employeeId, user.companyId);
  }
}
