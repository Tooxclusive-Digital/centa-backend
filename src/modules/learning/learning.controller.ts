import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  Res,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import type { FastifyReply } from 'fastify';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { Permission } from 'src/modules/auth/permissions/permission-keys';

import { CertificatesService } from './certificates.service';
import {
  AnswerDto,
  AssignCoursesDto,
  CertificatesQueryDto,
  GiveCertificatesDto,
  OpenCourseDto,
  RemindDto,
  SaveRulesDto,
  SuggestCourseDto,
} from './dto/learning.dto';
import { EnrolmentsService } from './enrolments.service';
import { LearningAdminService } from './learning-admin.service';
import { LearningRulesService } from './learning-rules.service';
import { MyLearningService } from './my-learning.service';

/** HR, admins and super admins. */
const MANAGES = [Permission.LearningManage];

function sendPdf(
  reply: FastifyReply,
  { pdf, filename }: { pdf: Buffer; filename: string },
) {
  return reply
    .header('Content-Type', 'application/pdf')
    .header('Content-Disposition', `attachment; filename="${filename}"`)
    .header('Content-Length', pdf.length)
    .send(pdf);
}

/**
 * Learn: courses Centa writes and companies assign. The /my routes are
 * anyone's own courses; the rest are for whoever runs Learn.
 */
@Controller('learning')
export class LearningController extends BaseController {
  constructor(
    private readonly my: MyLearningService,
    private readonly admin: LearningAdminService,
    private readonly rules: LearningRulesService,
    private readonly enrolments: EnrolmentsService,
    private readonly certificates: CertificatesService,
  ) {
    super();
  }

  // --- Your own courses ---------------------------------------------------

  @Get('my')
  @UseGuards(JwtAuthGuard)
  mine(@CurrentUser() user: User) {
    return this.my.list(user);
  }

  /** Courses they can start themselves. */
  @Get('my/open')
  @UseGuards(JwtAuthGuard)
  open(@CurrentUser() user: User) {
    return this.my.open(user);
  }

  @Post('my/:slug')
  @UseGuards(JwtAuthGuard)
  start(@CurrentUser() user: User, @Param('slug') slug: string) {
    return this.my.start(slug, user);
  }

  @Get('my/:slug')
  @UseGuards(JwtAuthGuard)
  myCourse(@CurrentUser() user: User, @Param('slug') slug: string) {
    return this.my.course(slug, user);
  }

  @Get('my/:slug/certificate')
  @UseGuards(JwtAuthGuard)
  async myCertificate(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Res() reply: FastifyReply,
  ) {
    return sendPdf(reply, await this.certificates.mine(slug, user));
  }

  @Get('my/:slug/lessons/:code')
  @UseGuards(JwtAuthGuard)
  myLesson(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Param('code') code: string,
  ) {
    return this.my.lesson(slug, code, user);
  }

  @Post('my/:slug/lessons/:code/answers')
  @UseGuards(JwtAuthGuard)
  answer(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Param('code') code: string,
    @Body() dto: AnswerDto,
  ) {
    return this.my.answer(slug, code, dto, user);
  }

  @Post('my/:slug/lessons/:code/finish')
  @UseGuards(JwtAuthGuard)
  finish(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Param('code') code: string,
  ) {
    return this.my.finish(slug, code, user);
  }

  // --- Running Learn ------------------------------------------------------

  @Get('courses')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  library(@CurrentUser() user: User) {
    return this.admin.library(user);
  }

  /** How many people each way of assigning reaches. */
  @Get('audience')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  audience(@CurrentUser() user: User) {
    return this.enrolments.audience(user.companyId);
  }

  @Get('report')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  report(@CurrentUser() user: User) {
    return this.admin.report(user);
  }

  @Post('suggestions')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  suggest(@CurrentUser() user: User, @Body() dto: SuggestCourseDto) {
    return this.admin.suggest(dto.message, user);
  }

  /** One course or several, to the same people. */
  @Post('assignments')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  assign(@CurrentUser() user: User, @Body() dto: AssignCoursesDto) {
    return this.enrolments.assign(dto, user);
  }

  @Delete('assignments/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  endAssignment(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.enrolments.end(id, user);
  }

  @Get('courses/:slug')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  course(@CurrentUser() user: User, @Param('slug') slug: string) {
    return this.admin.course(slug, user);
  }

  @Get('courses/:slug/lessons/:code')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  preview(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Param('code') code: string,
  ) {
    return this.admin.preview(slug, code, user);
  }

  @Get('courses/:slug/rules')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  courseRules(@CurrentUser() user: User, @Param('slug') slug: string) {
    return this.rules.forEditing(user.companyId, slug);
  }

  @Put('courses/:slug/rules')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  saveRules(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Body() dto: SaveRulesDto,
  ) {
    return this.rules.save(slug, dto, user);
  }

  /** Opens a course to staff, or closes it. */
  @Put('courses/:slug/open')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  setOpen(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Body() dto: OpenCourseDto,
  ) {
    return this.enrolments.setOpen(slug, dto.open, user);
  }

  /** Whether finishing a course earns a certificate. */
  @Put('courses/:slug/certificates')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  setCertificates(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Body() dto: GiveCertificatesDto,
  ) {
    return this.certificates.setGiven(slug, dto.on, user);
  }

  @Get('courses/:slug/people')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  people(@CurrentUser() user: User, @Param('slug') slug: string) {
    return this.admin.people(slug, user);
  }

  @Delete('courses/:slug/people/:employeeId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  removePerson(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
  ) {
    return this.enrolments.remove(slug, employeeId, user);
  }

  @Post('courses/:slug/remind')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  remind(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Body() dto: RemindDto,
  ) {
    return this.admin.remind(slug, dto.employeeIds, user);
  }

  /** Everyone who has finished, or one person, as one PDF. */
  @Get('courses/:slug/certificates')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', MANAGES)
  async courseCertificates(
    @CurrentUser() user: User,
    @Param('slug') slug: string,
    @Query() query: CertificatesQueryDto,
    @Res() reply: FastifyReply,
  ) {
    return sendPdf(
      reply,
      await this.certificates.forCourse(slug, user.companyId, query.employeeId),
    );
  }
}
