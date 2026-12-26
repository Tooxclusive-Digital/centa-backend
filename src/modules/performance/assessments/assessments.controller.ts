import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  UseGuards,
  SetMetadata,
  Patch,
  Query,
  Put,
} from '@nestjs/common';
import { AssessmentsService } from './assessments.service';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { CreateAssessmentDto } from './dto/create-assessment.dto';
import { SubmitAssessmentDto } from './dto/submit-assessment.dto';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import type { User } from 'src/common/types/user.type';
import { BaseController } from 'src/common/interceptor/base.controller';
import { GetDashboardAssessmentsDto } from './dto/get-dashboard-assessments.dto';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import { TaskGradingService } from './task-grading.service';
import { RateTaskDto } from './dto/rate-task.dto';

@Controller('performance-assessments')
@UseGuards(JwtAuthGuard)
export class AssessmentsController extends BaseController {
  constructor(
    private readonly assessmentsService: AssessmentsService,
    private readonly scope: TeamScopeService,
    private readonly grading: TaskGradingService,
  ) {
    super();
  }

  // Create a new assessment
  @Post()
  create(@Body() dto: CreateAssessmentDto, @CurrentUser() user: User) {
    return this.assessmentsService.createAssessment(dto, user);
  }

  // Start an assessment (by reviewer)
  @Patch(':id/start')
  start(@Param('id') id: string, @CurrentUser() user: User) {
    return this.assessmentsService.startAssessment(id, user);
  }

  // Submit section comments (intermediate save)
  @Post(':id/submit')
  submit(
    @Param('id') id: string,
    @Body() dto: SubmitAssessmentDto,
    @CurrentUser() user: User,
  ) {
    return this.assessmentsService.saveSectionComments(id, user.id, dto);
  }

  @Get('dashboard')
  async getDashboard(
    @CurrentUser() user: User,
    @Query() filters: GetDashboardAssessmentsDto,
  ) {
    const rows = await this.assessmentsService.getAssessmentsForDashboard(
      user.companyId,
      filters,
    );
    const inLine = await this.scope.filter(
      user,
      'performance',
      rows,
      (row) => row.revieweeId,
    );
    return this.assessmentsService.filterRestricted(user, inLine);
  }

  @Get('counts')
  async getCounts(@CurrentUser() user: User) {
    return this.assessmentsService.getCounts(user.companyId, {
      revieweeIds: await this.scope.visibleEmployeeIds(user, 'performance'),
    });
  }

  // Get full assessment with related data (self, manager, peer)
  @Get(':id')
  async getById(@Param('id') id: string, @CurrentUser() user: User) {
    const assessment = await this.assessmentsService.getAssessmentById(id);
    // The reviewer always sees it; otherwise the reviewee must be in your line.
    if (assessment.reviewerId !== user.id) {
      await this.scope.assertCanSee(user, 'performance', assessment.revieweeId);
      await this.assessmentsService.assertRestrictedAccess(user, assessment);
    }
    return {
      ...assessment,
      // Tells each viewer what they can do; the assessment itself is cached.
      viewer: {
        isReviewer: assessment.reviewerId === user.id,
        isHr: ['hr_manager', 'admin', 'super_admin'].includes(user.role),
        isReviewee:
          (await this.scope.employeeIdOf(user)) === assessment.revieweeId,
      },
    };
  }

  // Task ratings and the score they suggest. The service allows only the reviewer.
  @Get(':id/grading')
  getGrading(@Param('id') id: string, @CurrentUser() user: User) {
    return this.grading.grading(id, user);
  }

  @Put(':id/task-ratings/:goalId')
  rateTask(
    @Param('id') id: string,
    @Param('goalId') goalId: string,
    @Body() dto: RateTaskDto,
    @CurrentUser() user: User,
  ) {
    return this.grading.rateTask(id, goalId, dto.rating, dto.comment, user);
  }

  @Put(':id/team-results/:sharedTaskId')
  rateTeamResult(
    @Param('id') id: string,
    @Param('sharedTaskId') sharedTaskId: string,
    @Body() dto: RateTaskDto,
    @CurrentUser() user: User,
  ) {
    return this.grading.rateTeamResult(
      id,
      sharedTaskId,
      dto.rating,
      dto.comment,
      user,
    );
  }

  // Get assessments where user is the reviewee
  @Get('me/list')
  @SetMetadata('permissions', ['performance.reviews.read'])
  getOwnAssessments(@CurrentUser() user: User) {
    return this.assessmentsService.getAssessmentsForUser(user.id);
  }

  @Get('me/self/:employeeId')
  @SetMetadata('permissions', ['performance.reviews.read'])
  async getOwnSelfAssessments(
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
  ) {
    await this.scope.assertCanSee(user, 'performance', employeeId);
    return this.assessmentsService.filterRestricted(
      user,
      await this.assessmentsService.getAssessmentsForEmployee(employeeId),
    );
  }

  // Get assessments for manager’s direct reports in a cycle
  @Get('team/:cycleId')
  @SetMetadata('permissions', ['performance.reviews.read_team'])
  getTeamAssessments(
    @Param('cycleId') cycleId: string,
    @CurrentUser() user: User,
  ) {
    return this.assessmentsService.getTeamAssessments(user.id, cycleId);
  }

  // Get full summary for a user’s review in a cycle
  @Get('summary/:revieweeId/:cycleId')
  @SetMetadata('permissions', ['performance.reviews.manage_all'])
  getReviewSummary(
    @Param('revieweeId') revieweeId: string,
    @Param('cycleId') cycleId: string,
    @CurrentUser() user: User,
  ) {
    return this.assessmentsService.getReviewSummary(
      revieweeId,
      cycleId,
      user.companyId,
    );
  }
}
