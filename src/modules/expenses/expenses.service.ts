import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import {
  BadRequestException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import type { db } from 'src/drizzle/types/drizzle';
import { AuditService } from '../audit/audit.service';
import { eq, and, desc, sql, isNull, inArray } from 'drizzle-orm';
import { expenses } from './schema/expense.schema';
import { assertOwn } from 'src/common/records/own-records';
import type { User } from 'src/common/types/user.type';
import { AwsService } from 'src/common/aws/aws.service';
import {
  approvalSteps,
  approvalWorkflows,
  employees,
  users,
} from 'src/drizzle/schema';
import { expenseApprovals } from './schema/expense-approval.schema';
import { ExpensesSettingsService } from './settings/expense-settings.service';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { CreateBulkExpenseDto } from './dto/create-bulk-expense.dto';
import { ExportUtil } from 'src/utils/export.util';
import { S3StorageService } from 'src/common/aws/s3-storage.service';
import { PusherService } from 'src/modules/notification/services/pusher.service';
import { BellService } from 'src/modules/notification/services/bell.service';
import { CacheService } from 'src/common/cache/cache.service';
import { PushNotificationService } from '../notification/services/push-notification.service';
import { ApprovalRoutingService } from 'src/common/approvals/approval-routing.service';
import {
  stepLabel,
  stepsFor,
  type ApprovalStep,
} from 'src/common/approvals/approval-steps';

type Transaction = Parameters<Parameters<db['transaction']>[0]>[0];
/** Who approves a claim. `multi` false: it's approved as soon as it's sent. */
type Approvers = { chain: ApprovalStep[]; multi: boolean };

@Injectable()
export class ExpensesService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly auditService: AuditService,
    private awsService: AwsService,
    private readonly expenseSettingsService: ExpensesSettingsService,
    private readonly awsStorage: S3StorageService,
    private readonly pusher: PusherService,
    private readonly bell: BellService,
    private readonly cache: CacheService,
    private readonly push: PushNotificationService,
    private readonly routing: ApprovalRoutingService,
    private readonly scope: TeamScopeService,
  ) {}

  /** HR and payroll run claims, so they can file and change anyone's. */
  private runsClaims(user: User) {
    return (
      this.scope.seesEveryone(user, 'expenses') &&
      Boolean(user.permissions?.includes('expenses.manage'))
    );
  }

  /** Everyone else: their own and their team's, until it's decided. */
  private async assertCanChange(
    user: User,
    expense: { employeeId: string; status: string },
    change: 'changed' | 'deleted',
  ) {
    if (this.runsClaims(user)) return;
    if (!(await this.scope.isOwnOrTeam(user, expense.employeeId))) {
      throw new ForbiddenException(
        'You can only change reimbursements for yourself and people who report to you.',
      );
    }
    // "requested" until every step approves; "pending" then means
    // approved and waiting to be paid.
    if (expense.status !== 'requested') {
      throw this.alreadyDecided(change);
    }
  }

  private alreadyDecided(change: 'changed' | 'deleted') {
    return new BadRequestException(
      `This reimbursement has been decided, so it can’t be ${change}.`,
    );
  }

  /** The employee behind this login, for a claim they file for themselves. */
  private async ownEmployeeId(user: User) {
    const employeeId = await this.scope.employeeIdOfUser(
      user.companyId,
      user.id,
    );
    if (!employeeId) {
      throw new ForbiddenException('Only employees can claim reimbursements.');
    }
    return employeeId;
  }

  /** When the current step started waiting: the last approval, else when the steps were set. */
  private async waitingSince(
    expenseId: string,
    raisedAt: Date | string | null,
  ) {
    const [last] = await this.db
      .select({ at: expenseApprovals.createdAt })
      .from(expenseApprovals)
      .where(
        and(
          eq(expenseApprovals.expenseId, expenseId),
          inArray(expenseApprovals.action, ['approved', 'pending']),
        ),
      )
      .orderBy(desc(expenseApprovals.createdAt))
      .limit(1)
      .execute();
    return last?.at ?? raisedAt;
  }

  /** Tags used for Redis tag invalidation (optional, additive to versioning) */
  private tags(companyId: string) {
    return [
      `company:${companyId}:expenses`,
      `company:${companyId}:expenses:list`,
      `company:${companyId}:expenses:reports`,
    ];
  }

  // ---------- helpers for export ----------

  private async exportAndUploadExcel<T>(
    rows: T[],
    columns: { field: string; title: string }[],
    filenameBase: string,
    companyId: string,
    folder: string,
  ) {
    if (!rows.length) {
      throw new BadRequestException(`No data available for ${filenameBase}`);
    }
    const filePath = await ExportUtil.exportToExcel(
      rows,
      columns,
      filenameBase,
    );
    return this.awsStorage.uploadFilePath(
      filePath,
      companyId,
      'report',
      folder,
    );
  }

  private async exportAndUpload<T>(
    rows: T[],
    columns: { field: string; title: string }[],
    filenameBase: string,
    companyId: string,
    folder: string,
  ) {
    if (!rows.length) {
      throw new BadRequestException(`No data available for ${filenameBase}`);
    }
    const filePath = await ExportUtil.exportToCSV(rows, columns, filenameBase);
    return this.awsStorage.uploadFilePath(
      filePath,
      companyId,
      'report',
      folder,
    );
  }

  // ---------- approval flow ----------

  async handleExpenseApprovalFlow(expenseId: string, user: User) {
    const [{ amount }] = await this.db
      .select({ amount: expenses.amount })
      .from(expenses)
      .where(eq(expenses.id, expenseId))
      .execute();
    const approvers = await this.approversFor(user.companyId, Number(amount));
    const { workflowId } = await this.db.transaction((tx) =>
      this.setSteps(tx, expenseId, approvers, user),
    );
    if (!approvers.multi) await this.autoApprove(expenseId, workflowId, user);
  }

  /** In approval order, skipping steps this amount doesn't reach. */
  private async approversFor(
    companyId: string,
    amount: number,
  ): Promise<Approvers> {
    const settings =
      await this.expenseSettingsService.getExpenseSettings(companyId);
    const chain = stepsFor(settings.approverChain, amount);
    return { chain, multi: settings.multiLevelApproval && chain.length > 0 };
  }

  /**
   * Sets a claim's approval steps, unless it has some. `restart` clears those
   * first, with any approvals given, and returns who had approved.
   */
  private async setSteps(
    tx: Transaction,
    expenseId: string,
    { chain, multi }: Approvers,
    user: User,
    { restart = false } = {},
  ) {
    let [workflow] = await tx
      .select()
      .from(approvalWorkflows)
      .where(
        and(
          eq(approvalWorkflows.companyId, user.companyId),
          eq(approvalWorkflows.entityId, expenseId),
        ),
      )
      .execute();

    if (!workflow) {
      [workflow] = await tx
        .insert(approvalWorkflows)
        .values({
          name: 'Expense Approval',
          companyId: user.companyId,
          entityId: expenseId,
          entityDate: new Date().toDateString(),
          createdAt: new Date(),
        })
        .returning()
        .execute();
    }

    const workflowId = workflow.id;
    const existingSteps = await tx
      .select({ id: approvalSteps.id })
      .from(approvalSteps)
      .where(eq(approvalSteps.workflowId, workflowId))
      .execute();
    if (existingSteps.length && !restart) return { workflowId, cleared: [] };

    const cleared = existingSteps.length
      ? await tx
          .select({
            step: approvalSteps.role,
            approvedBy: expenseApprovals.actorId,
          })
          .from(expenseApprovals)
          .innerJoin(
            approvalSteps,
            eq(approvalSteps.id, expenseApprovals.stepId),
          )
          .where(
            and(
              eq(approvalSteps.workflowId, workflowId),
              eq(expenseApprovals.action, 'approved'),
            ),
          )
          .execute()
      : [];
    // The approvals go with their steps.
    await tx
      .delete(approvalSteps)
      .where(eq(approvalSteps.workflowId, workflowId))
      .execute();

    const steps = multi
      ? chain.map((step, idx) => ({
          workflowId,
          sequence: idx + 1,
          role: step.approver,
          minApprovals: 1,
          maxApprovals: 1,
          createdAt: new Date(),
        }))
      : [
          {
            workflowId,
            sequence: 1,
            role: 'finance_manager',
            status: 'approved',
            minApprovals: 1,
            maxApprovals: 1,
            createdAt: new Date(),
          },
        ];

    const createdSteps = await tx
      .insert(approvalSteps)
      .values(steps)
      .returning({ id: approvalSteps.id })
      .execute();

    await tx
      .insert(expenseApprovals)
      .values({
        expenseId,
        stepId: createdSteps[0].id,
        actorId: user.id,
        action: multi ? 'pending' : 'approved',
        remarks: multi ? 'Pending approval' : 'Auto-approved',
        createdAt: new Date(),
      })
      .execute();

    return { workflowId, cleared };
  }

  private async autoApprove(expenseId: string, workflowId: string, user: User) {
    const [step] = await this.db
      .select()
      .from(approvalSteps)
      .where(
        and(
          eq(approvalSteps.workflowId, workflowId),
          eq(approvalSteps.sequence, 1),
        ),
      )
      .execute();

    const [expense] = await this.db
      .update(expenses)
      .set({ status: 'pending' })
      .where(eq(expenses.id, expenseId))
      .returning()
      .execute();

    await this.pusher.createEmployeeNotification(
      user.companyId,
      expense.employeeId,
      `Your reimbursement request has been auto-approved`,
      'expense',
    );

    if (step) {
      await this.db
        .insert(expenseApprovals)
        .values({
          expenseId,
          stepId: step.id,
          actorId: user.id,
          action: 'approved',
          remarks: 'Auto-approved',
          createdAt: new Date(),
        })
        .execute();
    }

    // any status/write -> bump version to invalidate caches
    await this.cache.bumpCompanyVersion(user.companyId);
  }

  // ---------- writes (bump cache version) ----------

  async create(dto: CreateExpenseDto, user: User) {
    // Yourself, the people who report to you, or anyone for HR and payroll.
    if (!this.runsClaims(user)) {
      const employeeId = dto.employeeId || (await this.ownEmployeeId(user));
      if (!(await this.scope.isOwnOrTeam(user, employeeId))) {
        throw new ForbiddenException(
          'You can only claim reimbursements for yourself and people who report to you.',
        );
      }
      dto = { ...dto, employeeId };
    }
    await assertOwn(
      this.db,
      employees,
      dto.employeeId,
      user.companyId,
      'Employee',
    );
    let receiptUrl: string | null | undefined = dto.receiptUrl;

    // ✅ optional receipt
    if (receiptUrl) {
      const [meta, base64Data] = receiptUrl.split(',');

      if (!meta || !base64Data) {
        throw new BadRequestException('Invalid receipt format');
      }

      const isPdf = meta.includes('application/pdf');

      if (isPdf) {
        const pdfBuffer = Buffer.from(base64Data, 'base64');
        const fileName = `receipt-${Date.now()}.pdf`;
        receiptUrl = await this.awsService.uploadPdfToS3(
          dto.employeeId,
          fileName,
          pdfBuffer,
        );
      } else {
        const fileName = `receipt-${Date.now()}.jpg`;
        receiptUrl = await this.awsService.uploadImageToS3(
          dto.employeeId,
          fileName,
          receiptUrl,
        );
      }
    }

    const [expense] = await this.db
      .insert(expenses)
      .values({
        companyId: user.companyId,
        employeeId: dto.employeeId,
        date: dto.date.toString(),
        category: dto.category,
        purpose: dto.purpose,
        amount: dto.amount,
        status: 'requested',
        submittedAt: new Date(),
        receiptUrl: receiptUrl ?? null, // ✅
        paymentMethod: dto.paymentMethod,
      })
      .returning();

    await this.bell.requestMade({
      companyId: user.companyId,
      employeeId: expense.employeeId,
      message: `Reimbursement request by ${user.firstName} ${user.lastName} for ${dto.purpose} has been created.`,
      type: 'expense',
    });

    await this.handleExpenseApprovalFlow(expense.id, user);

    await this.auditService.logAction({
      action: 'create',
      entity: 'expense',
      entityId: expense.id,
      userId: user.id,
      details: 'Reimbursement created',
      changes: {
        date: expense.date,
        category: expense.category,
        purpose: expense.purpose,
        amount: expense.amount,
        status: expense.status,
        submittedAt: expense.submittedAt,
        receiptUrl: expense.receiptUrl,
        paymentMethod: expense.paymentMethod,
      },
    });

    await this.cache.bumpCompanyVersion(user.companyId);

    return expense;
  }

  async bulkCreateExpenses(companyId: string, rows: any[], user: User) {
    type Row = {
      'Employee Name': string;
      Date: string;
      Category: string;
      Purpose: string;
      Amount: string | number;
      'Payment Method': string;
    };

    const allEmployees = await this.db
      .select({
        id: employees.id,
        fullName: sql<string>`LOWER(${employees.firstName} || ' ' || ${employees.lastName})`,
      })
      .from(employees)
      .where(eq(employees.companyId, companyId));

    const employeeMap = new Map(
      allEmployees.map((e) => [e.fullName.toLowerCase(), e.id]),
    );

    const dtos: (CreateBulkExpenseDto & { employeeId: string })[] = [];

    for (const row of rows as Row[]) {
      const employeeName = row['Employee Name']?.trim().toLowerCase();
      if (!employeeName) continue;

      const employeeId = employeeMap.get(employeeName);
      if (!employeeId) continue;

      const dto = plainToInstance(CreateBulkExpenseDto, {
        date: row['Date'],
        category: row['Category'],
        purpose: row['Purpose'],
        amount: parseFloat(row['Amount'] as string),
        status: 'Requested',
        paymentMethod: row['Payment Method'],
      });

      const errors = await validate(dto);
      if (errors.length) continue;

      dtos.push({ ...dto, employeeId });
    }

    const inserted = await this.db.transaction(async (trx) => {
      const insertedExpenses: (typeof expenses.$inferSelect)[] = [];

      for (const dto of dtos) {
        const [expense] = await trx
          .insert(expenses)
          .values({
            companyId,
            employeeId: dto.employeeId,
            date: dto.date,
            category: dto.category,
            purpose: dto.purpose,
            amount: dto.amount,
            status: 'requested',
            submittedAt: new Date(),
            paymentMethod: dto.paymentMethod,
          })
          .returning()
          .execute();

        insertedExpenses.push(expense);
      }

      return insertedExpenses;
    });

    for (const expense of inserted) {
      await this.handleExpenseApprovalFlow(expense.id, user);
    }

    // write -> invalidate
    await this.cache.bumpCompanyVersion(companyId);

    return inserted;
  }

  async update(id: string, dto: UpdateExpenseDto, user: User) {
    const expense = await this.findOne(id);
    if (expense.companyId !== user.companyId) {
      throw new NotFoundException(`Reimbursement with ID ${id} not found`);
    }
    await this.assertCanChange(user, expense, 'changed');
    // Only its details, never who it's for or its status.
    if (!this.runsClaims(user)) {
      const { date, category, purpose, amount, receiptUrl, paymentMethod } =
        dto;
      dto = { date, category, purpose, amount, receiptUrl, paymentMethod };
    }
    await assertOwn(
      this.db,
      employees,
      dto.employeeId,
      user.companyId,
      'Employee',
    );

    // A new file comes as data. The saved receipt's own address, or nothing,
    // means it hasn't changed; an empty one removes it.
    const isNewFile = Boolean(dto.receiptUrl?.startsWith('data:'));
    let receiptUrl =
      isNewFile || dto.receiptUrl === '' ? dto.receiptUrl : undefined;
    const [meta = '', base64Data = ''] = isNewFile
      ? dto.receiptUrl!.split(',')
      : [];
    const isPdf = meta.includes('application/pdf');

    if (isNewFile) {
      if (isPdf) {
        const pdfBuffer = Buffer.from(base64Data, 'base64');
        const fileName = `receipt-${Date.now()}.pdf`;
        receiptUrl = await this.awsService.uploadPdfToS3(
          expense.employeeId,
          fileName,
          pdfBuffer,
        );
      } else {
        const fileName = `receipt-${Date.now()}.jpg`;
        receiptUrl = await this.awsService.uploadImageToS3(
          expense.employeeId,
          fileName,
          receiptUrl!,
        );
      }
    }

    // Approvals were given for the old amount, and a new one can need other
    // approvers, so a waiting claim starts over when its amount changes.
    const restart =
      expense.status === 'requested' &&
      dto.amount !== undefined &&
      Number(dto.amount) !== Number(expense.amount);
    const approvers = restart
      ? await this.approversFor(user.companyId, Number(dto.amount))
      : null;

    const { updated, steps } = await this.db.transaction(async (tx) => {
      const [updated] = await tx
        .update(expenses)
        .set({
          ...dto,
          receiptUrl: receiptUrl ?? expense.receiptUrl,
        })
        .where(
          and(
            eq(expenses.id, id),
            // Decided since it was read above.
            this.runsClaims(user)
              ? undefined
              : eq(expenses.status, 'requested'),
          ),
        )
        .returning();
      if (!updated) throw this.alreadyDecided('changed');
      const steps =
        approvers && updated.status === 'requested'
          ? await this.setSteps(tx, id, approvers, user, { restart })
          : null;
      return { updated, steps };
    });

    await this.auditService.logAction({
      action: 'update',
      entity: 'expense',
      entityId: updated.id,
      userId: user.id,
      details: 'Reimbursement updated',
      changes: {
        date: updated.date,
        category: updated.category,
        purpose: updated.purpose,
        amount: updated.amount,
        status: updated.status,
        submittedAt: updated.submittedAt,
        receiptUrl: updated.receiptUrl,
        paymentMethod: updated.paymentMethod,
        ...(steps && {
          previousAmount: expense.amount,
          clearedApprovals: steps.cleared,
        }),
      },
    });

    if (steps && !approvers!.multi) {
      await this.autoApprove(id, steps.workflowId, user);
      return this.findOne(id);
    }
    if (steps?.cleared.length) {
      await this.bell.requestMade({
        companyId: updated.companyId,
        employeeId: updated.employeeId,
        message: `${user.firstName} ${user.lastName} changed the amount of the reimbursement for ${updated.purpose}, so it needs approving again.`,
        type: 'expense',
      });
    }

    // write -> invalidate
    await this.cache.bumpCompanyVersion(updated.companyId);

    return updated;
  }
  async checkApprovalStatus(expenseId: string, user?: User) {
    // 1. Fetch expense and its workflow
    const [expense] = await this.db
      .select({
        id: expenses.id,
        expenseDate: expenses.date,
        approvalStatus: expenses.status,
        workflowId: approvalWorkflows.id,
        companyId: expenses.companyId,
        employeeId: expenses.employeeId,
        raisedAt: expenses.createdAt,
      })
      .from(expenses)
      .leftJoin(
        approvalWorkflows,
        and(
          eq(approvalWorkflows.entityId, expenses.id),
          eq(approvalWorkflows.companyId, expenses.companyId),
        ),
      )
      .where(eq(expenses.id, expenseId))
      .execute();

    if (!expense || (user && expense.companyId !== user.companyId)) {
      throw new NotFoundException(
        `Reimbursement with ID ${expenseId} not found`,
      );
    }

    if (!expense.workflowId) {
      throw new BadRequestException(`Approval workflow not initialized.`);
    }

    // 2. Fetch approval steps
    const steps = await this.db
      .select({
        id: approvalSteps.id,
        sequence: approvalSteps.sequence,
        role: approvalSteps.role,
        minApprovals: approvalSteps.minApprovals,
        maxApprovals: approvalSteps.maxApprovals,
        createdAt: approvalSteps.createdAt,
        status: approvalSteps.status,
      })
      .from(approvalSteps)
      .where(eq(approvalSteps.workflowId, expense.workflowId))
      .orderBy(approvalSteps.sequence)
      .execute();

    // 3. Load fallback roles from company settings
    const expenseSettings =
      await this.expenseSettingsService.getExpenseSettings(expense.companyId);
    const fallbackRoles = expenseSettings.fallbackRoles || [];

    // 4. Enrich steps with fallback eligibility
    const since = await this.waitingSince(expenseId, expense.raisedAt);
    const enrichedSteps = await Promise.all(
      steps.map(async (step) => {
        const acting = user
          ? await this.routing.canActOnStep(
              user,
              {
                approver: step.role,
                requesterEmployeeId: expense.employeeId,
              },
              fallbackRoles,
              since,
            )
          : null;
        return {
          ...step,
          fallbackRoles,
          label: stepLabel(step.role),
          isUserEligible: Boolean(acting),
          isFallback: acting === 'admin',
        };
      }),
    );

    return {
      expenseDate: expense.expenseDate,
      approvalStatus: expense.approvalStatus,
      steps: enrichedSteps,
    };
  }

  async handleExpenseApprovalAction(
    expenseId: string,
    user: User,
    action: 'approved' | 'rejected',
    remarks?: string,
  ) {
    const [expense] = await this.db
      .select({
        id: expenses.id,
        workflowId: approvalWorkflows.id,
        approvalStatus: expenses.status,
        employeeId: expenses.employeeId,
        companyId: expenses.companyId,
        raisedAt: expenses.createdAt,
      })
      .from(expenses)
      .leftJoin(
        approvalWorkflows,
        and(
          eq(approvalWorkflows.entityId, expenses.id),
          eq(approvalWorkflows.companyId, user.companyId),
        ),
      )
      .where(
        and(eq(expenses.id, expenseId), eq(expenses.companyId, user.companyId)),
      )
      .limit(1)
      .execute();

    if (!expense) throw new NotFoundException(`Reimbursement not found`);
    if (
      expense.approvalStatus === 'approved' ||
      expense.approvalStatus === 'rejected'
    ) {
      throw new BadRequestException(
        `This reimbursement has already been ${expense.approvalStatus}.`,
      );
    }
    if (!expense.workflowId) {
      throw new BadRequestException(
        `Approval workflow not initialized for this reimbursement.`,
      );
    }

    const steps = await this.db
      .select({
        id: approvalSteps.id,
        sequence: approvalSteps.sequence,
        role: approvalSteps.role,
        status: approvalSteps.status,
      })
      .from(approvalSteps)
      .where(eq(approvalSteps.workflowId, expense.workflowId))
      .orderBy(approvalSteps.sequence)
      .execute();

    const currentStep = steps.find((s) => s.status === 'pending');
    if (!currentStep)
      throw new BadRequestException(`No pending steps left to act on.`);

    const settings = await this.expenseSettingsService.getExpenseSettings(
      user.companyId,
    );
    const fallbackRoles = settings.fallbackRoles || [];
    const actorRole = currentStep.role;
    const acting = await this.routing.canActOnStep(
      user,
      { approver: actorRole, requesterEmployeeId: expense.employeeId },
      fallbackRoles,
      await this.waitingSince(expenseId, expense.raisedAt),
    );
    if (!acting) {
      throw new BadRequestException(
        `You do not have permission to take action on this step. Required: ${stepLabel(actorRole)}`,
      );
    }
    // A fallback approver clears every remaining step. Everyone else clears one.
    const isFallback =
      acting === 'admin' &&
      fallbackRoles.some((role) => this.routing.roleMatches(user.role, role));

    if (action === 'rejected') {
      await this.db
        .update(approvalSteps)
        .set({ status: 'rejected' })
        .where(eq(approvalSteps.id, currentStep.id))
        .execute();
      await this.db.insert(expenseApprovals).values({
        expenseId,
        actorId: user.id,
        action,
        remarks: remarks ?? '',
        stepId: currentStep.id,
        createdAt: new Date(),
      });
      await this.db
        .update(expenses)
        .set({
          status: 'rejected',
          rejectionReason: remarks ?? '',
          updatedAt: new Date(),
        })
        .where(eq(expenses.id, expenseId))
        .execute();

      await this.pusher.createEmployeeNotification(
        user.companyId,
        expense.employeeId,
        `Your reimbursement request has been ${action}`,
        'expense',
      );

      await this.push.createAndSendToEmployee(expense.employeeId, {
        title: 'Reimbursement request update',
        body: `Your reimbursement request has been ${action}`,
        route: '/screens/dashboard/reimbursement/reimbursement-details',
        data: {
          id: expenseId,
        },
        type: 'message',
      });

      // write -> invalidate
      await this.cache.bumpCompanyVersion(expense.companyId);

      return `Reimbursement rejected successfully`;
    }

    if (isFallback) {
      const remainingSteps = steps.filter((s) => s.status === 'pending');
      for (const step of remainingSteps) {
        await this.db
          .update(approvalSteps)
          .set({ status: 'approved' })
          .where(eq(approvalSteps.id, step.id))
          .execute();
        await this.db.insert(expenseApprovals).values({
          expenseId,
          actorId: user.id,
          action: 'approved',
          remarks: `[Fallback] ${remarks ?? ''}`,
          stepId: step.id,
          createdAt: new Date(),
        });
      }
      await this.db
        .update(expenses)
        .set({ status: 'pending', updatedAt: new Date() })
        .where(eq(expenses.id, expenseId))
        .execute();

      await this.pusher.createEmployeeNotification(
        user.companyId,
        expense.employeeId,
        `Your reimbursement request has been ${action}`,
        'expense',
      );

      await this.push.createAndSendToEmployee(expense.employeeId, {
        title: 'Reimbursement request update',
        body: `Your reimbursement request has been ${action}`,
        route: '/screens/dashboard/reimbursement/reimbursement-details',
        data: {
          id: expenseId,
        },
        type: 'message',
      });

      // write -> invalidate
      await this.cache.bumpCompanyVersion(expense.companyId);

      return `Reimbursement fully approved via fallback`;
    }

    await this.db
      .update(approvalSteps)
      .set({ status: 'approved' })
      .where(eq(approvalSteps.id, currentStep.id))
      .execute();
    await this.db.insert(expenseApprovals).values({
      expenseId,
      actorId: user.id,
      action,
      remarks: remarks ?? '',
      stepId: currentStep.id,
      createdAt: new Date(),
    });

    const allApproved = steps.every(
      (s) => s.id === currentStep.id || s.status === 'approved',
    );
    if (allApproved) {
      await this.db
        .update(expenses)
        .set({ status: 'pending', updatedAt: new Date() })
        .where(eq(expenses.id, expenseId))
        .execute();
    }

    await this.pusher.createEmployeeNotification(
      user.companyId,
      expense.employeeId,
      `Your reimbursement request has been ${action}`,
      'expense',
    );

    await this.push.createAndSendToEmployee(expense.employeeId, {
      title: 'Reimbursement request update',
      body: `Your reimbursement request has been ${action}`,
      route: '/screens/dashboard/reimbursement/reimbursement-details',
      data: {
        id: expenseId,
      },
      type: 'message',
    });

    // write -> invalidate
    await this.cache.bumpCompanyVersion(expense.companyId);

    return `Reimbursement ${action} successfully`;
  }

  async remove(id: string, user: User) {
    const exp = await this.findOne(id);
    if (exp.companyId !== user.companyId) {
      throw new NotFoundException(`Reimbursement with ID ${id} not found`);
    }
    await this.assertCanChange(user, exp, 'deleted');

    const [updated] = await this.db
      .update(expenses)
      .set({ deletedAt: new Date() })
      .where(eq(expenses.id, id))
      .returning();

    await this.auditService.logAction({
      action: 'delete',
      entity: 'expense',
      entityId: updated.id,
      userId: user.id,
      details: 'Reimbursement soft-deleted',
      changes: { deletedAt: updated.deletedAt },
    });

    // write -> invalidate
    await this.cache.bumpCompanyVersion(exp.companyId);

    return { success: true, id: updated.id };
  }

  // ---------- reads (cached) ----------

  findAll(companyId: string) {
    const latestApprovals = this.db.$with('latest_approvals').as(
      this.db
        .select({
          expenseId: expenseApprovals.expenseId,
          actorId: expenseApprovals.actorId,
          createdAt: expenseApprovals.createdAt,
          rowNumber:
            sql<number>`ROW_NUMBER() OVER (PARTITION BY ${expenseApprovals.expenseId} ORDER BY ${expenseApprovals.createdAt} DESC)`.as(
              'row_number',
            ),
        })
        .from(expenseApprovals)
        .where(eq(expenseApprovals.action, 'approved')),
    );

    // Wrap the heavy join in versioned cache
    return this.cache.getOrSetVersioned(
      companyId,
      ['expenses', 'list'],
      async () => {
        return this.db
          .with(latestApprovals)
          .select({
            id: expenses.id,
            date: expenses.date,
            submittedAt: expenses.submittedAt,
            category: expenses.category,
            purpose: expenses.purpose,
            amount: expenses.amount,
            status: expenses.status,
            paymentMethod: expenses.paymentMethod,
            receiptUrl: expenses.receiptUrl,
            requester: sql<string>`concat(${employees.firstName}, ' ', ${employees.lastName})`,
            employeeId: expenses.employeeId,
            approvedBy: sql<string>`concat(${users.firstName}, ' ', ${users.lastName})`,
          })
          .from(expenses)
          .leftJoin(employees, eq(expenses.employeeId, employees.id))
          .leftJoin(
            latestApprovals,
            and(
              eq(expenses.id, latestApprovals.expenseId),
              eq(latestApprovals.rowNumber, 1),
            ),
          )
          .leftJoin(users, eq(latestApprovals.actorId, users.id))
          .where(
            and(eq(expenses.companyId, companyId), isNull(expenses.deletedAt)),
          )
          .orderBy(desc(expenses.createdAt));
      },
      { tags: this.tags(companyId) },
    );
  }

  // (kept uncached unless you add companyId param)
  async findAllByEmployeeId(employeeId: string) {
    const expensesList = await this.db
      .select()
      .from(expenses)
      .where(eq(expenses.employeeId, employeeId))
      .orderBy(desc(expenses.createdAt));
    return expensesList;
  }

  // (kept uncached; lacks companyId to version keys correctly)
  async findOne(id: string) {
    const [expense] = await this.db
      .select()
      .from(expenses)
      .where(eq(expenses.id, id));
    if (!expense)
      throw new BadRequestException(`Reimbursement with ID ${id} not found`);
    return expense;
  }

  /** The report's rows about people this user may see. */
  async reimbursementReportFor(
    user: User,
    filters?: Parameters<ExpensesService['generateReimbursementReport']>[1],
  ) {
    const rows = await this.generateReimbursementReport(
      user.companyId,
      filters,
    );
    return this.scope.filter(user, 'expenses', rows, (row) => row.employeeId);
  }

  private async generateReimbursementReport(
    companyId: string,
    filters?: {
      fromDate?: string;
      toDate?: string;
      employeeId?: string;
      status?:
        | 'requested'
        | 'pending'
        | 'approved'
        | 'rejected'
        | 'all'
        | 'paid';
    },
  ) {
    // normalize filters to stable cache key parts
    const keyParts = [
      'expenses',
      'reports',
      'reimbursement',
      `from:${filters?.fromDate ?? ''}`,
      `to:${filters?.toDate ?? ''}`,
      `emp:${filters?.employeeId ?? ''}`,
      `status:${filters?.status ?? 'all'}`,
    ];

    const latestApprovals = this.db.$with('latest_approvals').as(
      this.db
        .select({
          expenseId: expenseApprovals.expenseId,
          actorId: expenseApprovals.actorId,
          createdAt: expenseApprovals.createdAt,
          rowNumber:
            sql<number>`ROW_NUMBER() OVER (PARTITION BY ${expenseApprovals.expenseId} ORDER BY ${expenseApprovals.createdAt} DESC)`.as(
              'row_number',
            ),
        })
        .from(expenseApprovals)
        .where(eq(expenseApprovals.action, 'approved')),
    );

    return this.cache.getOrSetVersioned(
      companyId,
      keyParts,
      async () => {
        let whereClause = and(
          eq(expenses.companyId, companyId),
          isNull(expenses.deletedAt),
        );

        if (filters?.fromDate)
          whereClause = and(
            whereClause,
            sql`${expenses.date} >= ${filters.fromDate}`,
          );
        if (filters?.toDate)
          whereClause = and(
            whereClause,
            sql`${expenses.date} <= ${filters.toDate}`,
          );
        if (filters?.employeeId)
          whereClause = and(
            whereClause,
            eq(expenses.employeeId, filters.employeeId),
          );
        if (filters?.status && filters.status !== 'all') {
          whereClause = and(whereClause, eq(expenses.status, filters.status));
        }

        return this.db
          .with(latestApprovals)
          .select({
            id: expenses.id,
            date: expenses.date,
            submittedAt: expenses.submittedAt,
            category: expenses.category,
            purpose: expenses.purpose,
            amount: expenses.amount,
            status: expenses.status,
            paymentMethod: expenses.paymentMethod,
            receiptUrl: expenses.receiptUrl,
            requester: sql<string>`concat(${employees.firstName}, ' ', ${employees.lastName})`,
            employeeId: expenses.employeeId,
            approvedBy: sql<string>`concat(${users.firstName}, ' ', ${users.lastName})`,
            approvalDate: latestApprovals.createdAt,
          })
          .from(expenses)
          .leftJoin(employees, eq(expenses.employeeId, employees.id))
          .leftJoin(
            latestApprovals,
            and(
              eq(expenses.id, latestApprovals.expenseId),
              eq(latestApprovals.rowNumber, 1),
            ),
          )
          .leftJoin(users, eq(latestApprovals.actorId, users.id))
          .where(whereClause)
          .orderBy(desc(expenses.createdAt));
      },
      { tags: this.tags(companyId) },
    );
  }

  async generateReimbursementReportToS3(
    user: User,
    format: 'excel' | 'csv' = 'csv',
    filters?: {
      fromDate?: string;
      toDate?: string;
      employeeId?: string;
      status?:
        | 'requested'
        | 'pending'
        | 'approved'
        | 'rejected'
        | 'paid'
        | 'all';
    },
  ) {
    const { companyId } = user;
    const allData = await this.reimbursementReportFor(user, filters);

    const rows = allData.map((r) => ({
      ExpenseID: r.id,
      Date: r.date,
      SubmittedAt: r.submittedAt,
      Category: r.category,
      Purpose: r.purpose,
      Amount: r.amount,
      Status: r.status,
      PaymentMethod: r.paymentMethod,
      Requester: r.requester,
      ApprovedBy: r.approvedBy,
      ApprovalDate: r.approvalDate,
    }));

    const columns = [
      { field: 'Date', title: 'Date' },
      { field: 'Requester', title: 'Requester' },
      { field: 'SubmittedAt', title: 'Submitted At' },
      { field: 'Category', title: 'Category' },
      { field: 'Purpose', title: 'Purpose' },
      { field: 'Amount', title: 'Amount (₦)' },
      { field: 'Status', title: 'Status' },
      { field: 'PaymentMethod', title: 'Payment Method' },
      { field: 'ApprovedBy', title: 'Approved By' },
      { field: 'ApprovalDate', title: 'Approval Date' },
    ];

    const filename = `reimbursement_report_${companyId}_${
      new Date().toISOString().split('T')[0]
    }`;

    if (format === 'excel') {
      return this.exportAndUploadExcel(
        rows,
        columns,
        filename,
        companyId,
        'reimbursement',
      );
    } else {
      return this.exportAndUpload(
        rows,
        columns,
        filename,
        companyId,
        'reimbursement',
      );
    }
  }
}
