import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { and, eq, inArray, ne } from 'drizzle-orm';

import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import type { User } from 'src/common/types/user.type';
import { DRIZZLE } from 'src/drizzle/drizzle.module';
import {
  employee_termination_checklist,
  employeeChecklistStatus,
  employeeOnboarding,
  employees,
  onboardingTemplateChecklists,
  termination_sessions,
} from 'src/drizzle/schema';
import type { db } from 'src/drizzle/types/drizzle';
import { OffboardingService } from 'src/modules/lifecycle/offboarding/offboarding.service';

export type ManagerTask = {
  kind: 'onboarding' | 'offboarding';
  id: string;
  title: string;
  employeeId: string;
  employeeName: string;
};

/** Onboarding and offboarding checklist items that fall to the line manager. */
@Injectable()
export class TeamTasksService {
  constructor(
    @Inject(DRIZZLE) private readonly db: db,
    private readonly scope: TeamScopeService,
    private readonly offboarding: OffboardingService,
  ) {}

  async list(user: User): Promise<ManagerTask[]> {
    const me = await this.scope.employeeIdOf(user);
    if (!me) return [];
    const lines = await this.scope.allLines(user.companyId);
    const direct = lines.filter((l) => l.managerId === me).map((l) => l.id);
    if (!direct.length) return [];

    const [onboarding, offboarding] = await Promise.all([
      this.db
        .select({
          id: employeeChecklistStatus.id,
          title: onboardingTemplateChecklists.title,
          employeeId: employees.id,
          firstName: employees.firstName,
          lastName: employees.lastName,
        })
        .from(employeeChecklistStatus)
        .innerJoin(
          onboardingTemplateChecklists,
          eq(
            onboardingTemplateChecklists.id,
            employeeChecklistStatus.checklistId,
          ),
        )
        .innerJoin(
          employees,
          eq(employees.id, employeeChecklistStatus.employeeId),
        )
        .innerJoin(
          employeeOnboarding,
          eq(employeeOnboarding.employeeId, employees.id),
        )
        .where(
          and(
            inArray(employees.id, direct),
            eq(onboardingTemplateChecklists.assignee, 'manager'),
            ne(employeeChecklistStatus.status, 'completed'),
            ne(employeeOnboarding.status, 'completed'),
          ),
        )
        .execute(),
      this.db
        .select({
          id: employee_termination_checklist.id,
          title: employee_termination_checklist.name,
          employeeId: employees.id,
          firstName: employees.firstName,
          lastName: employees.lastName,
        })
        .from(employee_termination_checklist)
        .innerJoin(
          termination_sessions,
          eq(termination_sessions.id, employee_termination_checklist.sessionId),
        )
        .innerJoin(employees, eq(employees.id, termination_sessions.employeeId))
        .where(
          and(
            inArray(employees.id, direct),
            eq(employee_termination_checklist.assignee, 'manager'),
            eq(employee_termination_checklist.completed, false),
            eq(termination_sessions.status, 'in_progress'),
          ),
        )
        .execute(),
    ]);

    const shape =
      (kind: ManagerTask['kind']) => (row: (typeof onboarding)[number]) => ({
        kind,
        id: row.id,
        title: row.title,
        employeeId: row.employeeId,
        employeeName: `${row.firstName} ${row.lastName}`.trim(),
      });
    return [
      ...onboarding.map(shape('onboarding')),
      ...offboarding.map(shape('offboarding')),
    ];
  }

  /** Only tasks in your own list, so nobody ticks someone else's. */
  async complete(user: User, kind: ManagerTask['kind'], id: string) {
    const tasks = await this.list(user);
    if (!tasks.some((task) => task.kind === kind && task.id === id)) {
      throw new NotFoundException('That task isn’t on your list.');
    }
    if (kind === 'offboarding') {
      return this.offboarding.updateChecklist(id, user);
    }
    if (kind !== 'onboarding') {
      throw new BadRequestException('Unknown task type.');
    }
    await this.db
      .update(employeeChecklistStatus)
      .set({ status: 'completed', completedAt: new Date() })
      .where(eq(employeeChecklistStatus.id, id))
      .execute();
    return { id, status: 'completed' };
  }
}
