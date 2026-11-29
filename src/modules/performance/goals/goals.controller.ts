import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  SetMetadata,
  Query,
  ForbiddenException,
  ParseUUIDPipe,
} from '@nestjs/common';
import { GoalsService } from './goals.service';
import { GoalActivityService } from './goal-activity.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
import { AddGoalProgressDto } from './dto/add-goal-progress.dto';
import { AddGoalCommentDto } from './dto/add-goal-comment.dto';
import { UploadGoalAttachmentDto } from './dto/upload-goal-attachment.dto';
import { UpdateGoalAttachmentDto } from './dto/update-goal-attachment.dto';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import type { User } from 'src/common/types/user.type';
import { BaseController } from 'src/common/interceptor/base.controller';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import { canSeeTask, type TaskVisibility } from './task-visibility';

type VisibleTask = {
  visibility?: TaskVisibility | null;
  employeeId?: string | null;
  assignedBy?: string | null;
  status?: string | null;
};

@Controller('performance-goals')
@UseGuards(JwtAuthGuard)
export class GoalsController extends BaseController {
  constructor(
    private readonly goalsService: GoalsService,
    private readonly activityService: GoalActivityService,
    private readonly scope: TeamScopeService,
  ) {
    super();
  }

  @Post()
  @SetMetadata('permissions', ['performance.goals.create'])
  create(@Body() dto: CreateGoalDto, @CurrentUser() user: User) {
    return this.goalsService.create(dto, user);
  }

  /** Keeps the tasks this user may see; see ./task-visibility.ts. */
  private async visibleTasks<T extends VisibleTask>(
    user: User,
    rows: T[],
  ): Promise<T[]> {
    const below = await this.scope.visibleEmployeeIds(user, 'performance');
    if (!below) return rows; // HR and anyone who sees everyone
    const employeeId = await this.scope.employeeIdOf(user);
    const visible: T[] = [];
    for (const row of rows) {
      const isLineManager =
        row.visibility === 'private' &&
        row.status === 'pending_approval' &&
        Boolean(row.employeeId) &&
        (await this.scope.lineManagerUserId(
          user.companyId,
          row.employeeId as string,
        )) === user.id;
      const allowed = canSeeTask(row, {
        userId: user.id,
        employeeId,
        seesEveryone: false,
        inLine: Boolean(row.employeeId && below.has(row.employeeId)),
        isLineManager,
      });
      if (allowed) visible.push(row);
    }
    return visible;
  }

  @Get()
  @SetMetadata('permissions', ['performance.goals.read'])
  async findAll(@CurrentUser() user: User, @Query('status') status: string) {
    const rows = await this.goalsService.findAll(user.companyId, status);
    return this.visibleTasks(user, rows);
  }

  /**
   * Measured tasks (KPIs) in a cycle: `mine`, or `team` for everyone the
   * user can see apart from themselves. Defaults to the cycle running today.
   */
  @Get('kpis')
  @SetMetadata('permissions', ['performance.goals.read'])
  async kpis(
    @CurrentUser() user: User,
    @Query('scope') scope?: string,
    @Query('cycleId', new ParseUUIDPipe({ optional: true })) cycleId?: string,
  ) {
    const me = await this.scope.employeeIdOf(user);
    if (scope === 'team') {
      const visible = await this.scope.visibleEmployeeIds(user, 'performance');
      const result = await this.goalsService.findKpis(user.companyId, {
        cycleId,
        employeeIds: visible ? [...visible] : null,
        except: me,
      });
      return { ...result, tasks: await this.visibleTasks(user, result.tasks) };
    }
    return this.goalsService.findKpis(user.companyId, {
      cycleId,
      employeeIds: me ? [me] : [],
    });
  }

  @Get('employee/:employeeId')
  @SetMetadata('permissions', ['performance.goals.read'])
  async findAllByEmployeeId(
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
    @Query('status') status?: string,
  ) {
    // Company-wide tasks show to anyone; the rest follow the reporting line.
    const rows = await this.goalsService.findAllByEmployeeId(
      user.companyId,
      employeeId,
      status,
    );
    return this.visibleTasks(user, rows);
  }

  @Get(':id')
  @SetMetadata('permissions', ['performance.goals.read'])
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    const task = await this.goalsService.findOne(id, user.companyId, user);
    const [visible] = await this.visibleTasks(user, [task]);
    if (!visible) {
      throw new ForbiddenException(
        task.visibility === 'private'
          ? 'This task is private to its owner and HR.'
          : 'You can only see yourself and people who report to you.',
      );
    }
    return task;
  }

  @Get('status-counts')
  @SetMetadata('permissions', ['performance.goals.read'])
  async getStatusCounts(@CurrentUser() user: User) {
    return this.goalsService.getStatusCount(
      user.companyId,
      await this.scope.visibleEmployeeIds(user, 'performance'),
    );
  }

  @Get('status-counts/employee/:employeeId')
  @SetMetadata('permissions', ['performance.goals.read'])
  async getStatusCountsForEmployee(
    @CurrentUser() user: User,
    @Param('employeeId') employeeId: string,
  ) {
    await this.scope.assertCanSee(user, 'performance', employeeId);
    return this.goalsService.getStatusCountForEmployee(
      user.companyId,
      employeeId,
    );
  }

  @Patch(':id')
  @SetMetadata('permissions', ['performance.goals.edit'])
  update(
    @Param('id') id: string,
    @Body() dto: UpdateGoalDto,
    @CurrentUser() user: User,
  ) {
    return this.goalsService.update(id, dto, user);
  }

  @Patch(':id/publish')
  @SetMetadata('permissions', ['performance.goals.edit'])
  publish(@Param('id') id: string, @CurrentUser() user: User) {
    return this.goalsService.publishGoalAndSubGoals(id, user);
  }

  @Delete(':id')
  @SetMetadata('permissions', ['performance.goals.edit'])
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.goalsService.remove(id, user);
  }

  @Delete(':id/:employeeId/archive')
  @SetMetadata('permissions', ['performance.goals.edit'])
  archiveForEmployee(
    @Param('id') id: string,
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
  ) {
    return this.goalsService.archiveForEmployee(id, employeeId, user);
  }

  // ------- Progress Updates -------
  @Post(':id/progress')
  @SetMetadata('permissions', ['performance.goals.edit'])
  addProgress(
    @Param('id') goalId: string,
    @Body() dto: AddGoalProgressDto,
    @CurrentUser() user: User,
  ) {
    return this.activityService.addProgressUpdate(goalId, dto, user);
  }

  @Get(':id/progress')
  @SetMetadata('permissions', ['performance.goals.read'])
  getProgress(@Param('id') goalId: string, @CurrentUser() user: User) {
    return this.activityService.getLatestProgressValue(goalId, user.companyId);
  }

  // ------- Comments -------
  @Post(':id/comments')
  @SetMetadata('permissions', ['performance.goals.edit'])
  addComment(
    @Param('id') goalId: string,
    @Body() dto: AddGoalCommentDto,
    @CurrentUser() user: User,
  ) {
    return this.activityService.addComment(goalId, user, dto);
  }

  @Patch('comments/:commentId')
  @SetMetadata('permissions', ['performance.goals.edit'])
  updateComment(
    @Param('commentId') commentId: string,
    @Body('comment') comment: string,
    @CurrentUser() user: User,
  ) {
    return this.activityService.updateComment(commentId, user, comment);
  }

  @Delete('comments/:commentId')
  @SetMetadata('permissions', ['performance.goals.edit'])
  deleteComment(
    @Param('commentId') commentId: string,
    @CurrentUser() user: User,
  ) {
    return this.activityService.deleteComment(commentId, user);
  }

  // ------- Attachments -------
  @Post(':id/attachments')
  @SetMetadata('permissions', ['performance.goals.edit'])
  uploadAttachment(
    @Param('id') goalId: string,
    @Body() dto: UploadGoalAttachmentDto,
    @CurrentUser() user: User,
  ) {
    return this.activityService.uploadGoalAttachment(goalId, dto, user);
  }

  @Patch('attachments/:attachmentId')
  @SetMetadata('permissions', ['performance.goals.edit'])
  updateAttachment(
    @Param('attachmentId') attachmentId: string,
    @Body() dto: UpdateGoalAttachmentDto,
    @CurrentUser() user: User,
  ) {
    return this.activityService.updateAttachment(attachmentId, user, dto);
  }

  @Delete('attachments/:attachmentId')
  @SetMetadata('permissions', ['performance.goals.edit'])
  deleteAttachment(
    @Param('attachmentId') attachmentId: string,
    @CurrentUser() user: User,
  ) {
    return this.activityService.deleteAttachment(attachmentId, user);
  }

  @Patch(':id/approve')
  @SetMetadata('permissions', ['performance.goals.edit'])
  approve(@Param('id') id: string, @CurrentUser() user: User) {
    return this.goalsService.approveGoal(id, user);
  }

  @Patch(':id/reject')
  @SetMetadata('permissions', ['performance.goals.edit'])
  reject(
    @Param('id') id: string,
    @Body('reason') reason: string,
    @CurrentUser() user: User,
  ) {
    return this.goalsService.rejectGoal(id, reason, user);
  }
}
