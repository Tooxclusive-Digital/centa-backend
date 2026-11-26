import {
  Controller,
  Post,
  Patch,
  Get,
  Param,
  Body,
  UseGuards,
  SetMetadata,
} from '@nestjs/common';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import type { User } from 'src/common/types/user.type';
import { CreateConclusionDto } from './dto/create-conclusion.dto';
import { UpdateConclusionDto } from './dto/update-conclusion.dto';
import { AssessmentConclusionsService } from './conclusions.service';
import { AssessmentsService } from '../assessments.service';
import { BaseController } from 'src/common/interceptor/base.controller';

/**
 * Being the reviewer is what counts, and that comes from the reporting line,
 * so a line manager may hold any role. The service allows only the reviewer.
 */
const WRITE_REVIEW = [
  'performance.reviews.submit_self',
  'performance.reviews.submit_manager',
  'performance.reviews.manage_all',
];

@Controller('assessments/:assessmentId/conclusion')
@UseGuards(JwtAuthGuard)
export class AssessmentConclusionsController extends BaseController {
  constructor(
    private readonly conclusionsService: AssessmentConclusionsService,
    private readonly assessments: AssessmentsService,
  ) {
    super();
  }

  // ---------------------
  // Core CRUD
  // ---------------------

  // Create a conclusion — line manager / HR
  @Post()
  @SetMetadata('anyPermissions', WRITE_REVIEW)
  create(
    @Param('assessmentId') assessmentId: string,
    @Body() dto: CreateConclusionDto,
    @CurrentUser() user: User,
  ) {
    return this.conclusionsService.createConclusion(assessmentId, dto, user);
  }

  // Update a conclusion
  @Patch()
  @SetMetadata('anyPermissions', WRITE_REVIEW)
  update(
    @Param('assessmentId') assessmentId: string,
    @Body() dto: UpdateConclusionDto,
    @CurrentUser() user: User,
  ) {
    return this.conclusionsService.updateConclusion(assessmentId, dto, user);
  }

  // Get conclusion
  @Get()
  @SetMetadata('anyPermissions', [
    'performance.reviews.read',
    'performance.reviews.read_team',
    'performance.reviews.manage_all',
  ])
  async get(
    @Param('assessmentId') assessmentId: string,
    @CurrentUser() user: User,
  ) {
    await this.assessments.assertCanRead(assessmentId, user);
    return this.conclusionsService.getConclusionByAssessment(
      assessmentId,
      user.companyId,
    );
  }

  // ---------------------
  // Workflow
  // ---------------------

  // The employee or the reviewer signs the finished review, when its
  // template asks for signatures. The service checks who's signing.
  @Post('sign')
  @SetMetadata('anyPermissions', [
    'performance.reviews.read',
    'performance.reviews.submit_self',
    ...WRITE_REVIEW,
  ])
  async sign(
    @Param('assessmentId') assessmentId: string,
    @CurrentUser() user: User,
  ) {
    await this.assessments.assertCanRead(assessmentId, user);
    return this.conclusionsService.sign(assessmentId, user);
  }

  // The reviewer completes the review. There is no HR approval step.
  @Post('complete')
  @SetMetadata('anyPermissions', WRITE_REVIEW)
  complete(
    @Param('assessmentId') assessmentId: string,
    @CurrentUser() user: User,
  ) {
    return this.conclusionsService.completeReview(assessmentId, user);
  }
}
