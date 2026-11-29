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
  ParseUUIDPipe,
} from '@nestjs/common';
import { FeedbackService } from './feedback.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import type { User } from 'src/common/types/user.type';
import { BaseController } from 'src/common/interceptor/base.controller';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';
import { ContinuousFeedbackService } from './continuous-feedback.service';
import { AskForFeedbackDto, GiveFeedbackDto } from './dto/quick-feedback.dto';

/** Anyone who can give feedback of some kind. */
const GIVES_FEEDBACK = [
  'performance.reviews.submit_self',
  'performance.reviews.submit_peer',
  'performance.reviews.submit_manager',
  'performance.reviews.read',
];

@Controller('feedback')
@UseGuards(JwtAuthGuard)
export class FeedbackController extends BaseController {
  constructor(
    private readonly feedbackService: FeedbackService,
    private readonly scope: TeamScopeService,
    private readonly continuous: ContinuousFeedbackService,
  ) {
    super();
  }

  /** Quick feedback to a colleague, or an answer to a request for it. */
  @Post('quick')
  @SetMetadata('anyPermissions', GIVES_FEEDBACK)
  give(@Body() dto: GiveFeedbackDto, @CurrentUser() user: User) {
    return this.continuous.give(dto, user);
  }

  /** Feedback on a task this user may read, and requests about it. */
  @Get('task/:goalId')
  @SetMetadata('anyPermissions', [...GIVES_FEEDBACK, 'performance.goals.read'])
  forTask(
    @Param('goalId', ParseUUIDPipe) goalId: string,
    @CurrentUser() user: User,
  ) {
    return this.continuous.forTask(goalId, user);
  }

  /** Requests waiting on this user, and the ones they've made. */
  @Get('requests')
  @SetMetadata('anyPermissions', GIVES_FEEDBACK)
  requests(@CurrentUser() user: User) {
    return this.continuous.requests(user);
  }

  /** Asks up to three colleagues for feedback on a task of yours. */
  @Post('requests')
  @SetMetadata('anyPermissions', GIVES_FEEDBACK)
  ask(@Body() dto: AskForFeedbackDto, @CurrentUser() user: User) {
    return this.continuous.ask(dto, user);
  }

  @Post('requests/:id/decline')
  @SetMetadata('anyPermissions', GIVES_FEEDBACK)
  decline(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: User) {
    return this.continuous.decline(id, user);
  }

  // Submit feedback (self, peer, or manager)
  @Post()
  @SetMetadata('anyPermissions', [
    'performance.reviews.submit_self',
    'performance.reviews.submit_peer',
    'performance.reviews.submit_manager',
  ])
  create(
    @Body() createFeedbackDto: CreateFeedbackDto,
    @CurrentUser() user: User,
  ) {
    return this.feedbackService.create(createFeedbackDto, user);
  }

  // View all feedbacks (admin/super admin)
  @Get()
  @SetMetadata('permissions', ['performance.reviews.read'])
  async findAll(
    @CurrentUser() user: User,
    @Query('type') type?: string,
    @Query('departmentId') departmentId?: string,
  ) {
    const rows = await this.feedbackService.findAll(user.companyId, {
      type,
      departmentId,
    });
    return this.scope.filter(
      user,
      'performance',
      rows,
      (row) => row.recipientId,
    );
  }

  // Get feedback counts (if user is admin or manager)
  @Get('counts')
  @SetMetadata('permissions', ['performance.reviews.read'])
  async getCounts(@CurrentUser() user: User) {
    return this.feedbackService.getCounts(
      user.companyId,
      [],
      await this.scope.visibleEmployeeIds(user, 'performance'),
    );
  }

  // Get feedback counts for a specific employee
  @Get('counts/employee/:employeeId')
  @SetMetadata('permissions', ['performance.reviews.read'])
  async getCountsForEmployee(
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
  ) {
    await this.scope.assertCanSee(user, 'performance', employeeId);
    return this.feedbackService.getCountsForEmployee(
      user.companyId,
      employeeId,
    );
  }

  // Get feedbacks for a specific employee (if user is admin or manager)
  @Get('employee/:employeeId')
  @SetMetadata('permissions', ['performance.reviews.read'])
  async getForEmployee(
    @Param('employeeId') employeeId: string,
    @CurrentUser() user: User,
    @Query('type') type?: string,
  ) {
    await this.scope.assertCanSee(user, 'performance', employeeId);
    return this.feedbackService.findAllByEmployeeId(
      user.companyId,
      employeeId,
      {
        type,
      },
    );
  }

  // Get feedback visible to the current viewer for a given recipient
  @Get('recipient/:recipientId')
  @SetMetadata('anyPermissions', [
    'performance.reviews.read',
    'performance.reviews.read_team',
    'performance.reviews.manage_all',
  ])
  getForRecipient(
    @Param('recipientId') recipientId: string,
    @CurrentUser() user: User,
  ) {
    return this.feedbackService.getFeedbackForRecipient(recipientId, user);
  }

  // Get a specific feedback item (if the user has access)
  @Get(':id')
  @SetMetadata('permissions', ['performance.reviews.read'])
  findOne(@Param('id') id: string, @CurrentUser() user: User) {
    return this.feedbackService.findOne(id, user);
  }

  // Update feedback (if user is owner or admin)
  @Patch(':id')
  @SetMetadata('permissions', ['performance.reviews.manage_all'])
  update(
    @Param('id') id: string,
    @Body() dto: UpdateFeedbackDto,
    @CurrentUser() user: User,
  ) {
    return this.feedbackService.update(id, dto, user);
  }

  // Delete feedback (admin or owner)
  @Delete(':id')
  @SetMetadata('permissions', ['performance.reviews.manage_all'])
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.feedbackService.remove(id, user);
  }
}
