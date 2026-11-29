import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  Ip,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { FastifyReply } from 'fastify';

import { CacheService } from 'src/common/cache/cache.service';
import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { CurrentPlatformAdmin } from 'src/modules/platform-admin/decorator/current-platform-admin.decorator';
import { PlatformAuthGuard } from 'src/modules/platform-admin/guards/platform-auth.guard';
import type { PlatformAdminUser } from 'src/modules/platform-admin/types/platform-admin.type';

import { decisionPage, messagePage } from './consent-page';
import { RedeemHandoffDto, RequestSupportAccessDto } from './dto';
import { limitPerMinute } from './rate-limit';
import { SupportAccessService } from './support-access.service';

/** Who in a company sees the banner and can end support access. */
const COMPANY_ADMIN_ROLES = ['super_admin', 'admin', 'hr_manager'];

const formatWhen = (date: Date) =>
  new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);

/**
 * CentaHR support's side, from the support app: find a company's super
 * admin, ask for access, and start sessions. The operator is whoever's
 * platform token it is, never something the request says. Nothing here
 * approves: only the company can, from its email.
 */
@Controller('platform/support-access')
@UseGuards(PlatformAuthGuard)
export class PlatformSupportAccessController extends BaseController {
  constructor(private readonly supportAccess: SupportAccessService) {
    super();
  }

  /** HR managers and super admins to ask, by company name or email. */
  @Get('search')
  search(@Query('q') q?: string) {
    return this.supportAccess.searchAccountHolders(q ?? '');
  }

  @Post('request')
  request(
    @Body() dto: RequestSupportAccessDto,
    @CurrentPlatformAdmin() admin: PlatformAdminUser,
  ) {
    return this.supportAccess.requestAccess({
      accountUserId: dto.accountUserId,
      admin,
      reason: dto.reason,
    });
  }

  @Get('mine')
  mine(@CurrentPlatformAdmin() admin: PlatformAdminUser) {
    return this.supportAccess.listForOperator(admin.id);
  }

  @Get('company/:companyId')
  forCompany(@Param('companyId', ParseUUIDPipe) companyId: string) {
    return this.supportAccess.listForCompany(companyId);
  }

  /** A one-time code to open the dashboard with; never the token itself. */
  @Post(':grantId/handoff')
  handoff(
    @Param('grantId', ParseUUIDPipe) grantId: string,
    @CurrentPlatformAdmin() admin: PlatformAdminUser,
  ) {
    return this.supportAccess.createHandoffCode(grantId, admin);
  }
}

/**
 * The company's side, straight from the email: a page served here as HTML,
 * so the person asked needn't sign in, least of all to decline. Reached
 * through the dashboard's /backend rewrite.
 */
@Controller('support-access')
export class PublicSupportAccessController {
  constructor(
    private readonly supportAccess: SupportAccessService,
    private readonly cache: CacheService,
  ) {}

  /** The request, with Approve and Decline buttons. Opening it decides nothing. */
  @Get()
  async review(
    @Query('token') token: string,
    @Ip() ip: string,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    reply.header('Content-Type', 'text/html; charset=utf-8');
    reply.header('Cache-Control', 'no-store');
    try {
      await limitPerMinute(this.cache, 'review', ip, 20);
      const details = await this.supportAccess.describeForConsent(token);
      if (details.status !== 'pending') {
        return messagePage('Support access', [
          details.status === 'expired'
            ? 'This request has expired. Ask CentaHR support to send a new one.'
            : 'This request has already been answered.',
        ]);
      }
      return decisionPage({ token, ...details });
    } catch (error) {
      return messagePage('Support access', [messageOf(error)]);
    }
  }

  /** Approve or decline: posted by the buttons on the page above. */
  @Post()
  @HttpCode(200)
  async decide(
    @Query('token') token: string,
    @Query('decision') decision: string,
    @Ip() ip: string,
    @Res({ passthrough: true }) reply: FastifyReply,
  ) {
    reply.header('Content-Type', 'text/html; charset=utf-8');
    reply.header('Cache-Control', 'no-store');
    try {
      await limitPerMinute(this.cache, 'decide', ip, 20);
      if (decision === 'approve') {
        const { until } = await this.supportAccess.approve(token);
        return messagePage('Access approved', [
          `CentaHR support can work in your account${until ? ` until ${formatWhen(until)}` : ' for the next 3 days'}.`,
          "You'll see a banner in CentaHR while they have access, and you or your HR team can end it there at any time.",
        ]);
      }
      if (decision === 'deny') {
        await this.supportAccess.deny(token);
        return messagePage('Request declined', [
          "Nobody has been given access to your account. We've let CentaHR support know.",
        ]);
      }
      return messagePage('Support access', [
        'Choose Approve or Decline on the request.',
      ]);
    } catch (error) {
      return messagePage('Support access', [messageOf(error)]);
    }
  }

  /**
   * Swaps a handoff code for a support session. The dashboard's server
   * calls this, so the token never reaches a browser before it's in an
   * httpOnly session cookie.
   */
  @Post('redeem')
  @HttpCode(200)
  async redeem(@Body() dto: RedeemHandoffDto, @Ip() ip: string) {
    await limitPerMinute(this.cache, 'redeem', ip, 10);
    return this.supportAccess.redeemHandoffCode(dto.code);
  }
}

/**
 * The company's view from inside CentaHR: the live session for the banner,
 * the history, and ending it. For its admins and HR, who can see and stop
 * someone working in their account.
 */
@Controller('account/support-access')
@UseGuards(JwtAuthGuard)
export class AccountSupportAccessController extends BaseController {
  constructor(private readonly supportAccess: SupportAccessService) {
    super();
  }

  @Get()
  history(@CurrentUser() user: User) {
    this.assertCompanyAdmin(user);
    return this.supportAccess.listForCompany(user.companyId);
  }

  /** The live grant, for the banner. Never shown to support itself. */
  @Get('active')
  async active(@CurrentUser() user: User) {
    if (user.impersonatedBy || !COMPANY_ADMIN_ROLES.includes(user.role)) {
      return null;
    }
    return this.supportAccess.findActiveGrant(user.companyId);
  }

  @Post(':id/revoke')
  revoke(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: User,
    @Ip() ip: string,
  ) {
    // Ending it is the company's call, not support's.
    if (user.impersonatedBy) {
      throw new ForbiddenException('Only the company can end support access.');
    }
    this.assertCompanyAdmin(user);
    return this.supportAccess.revoke(id, user.companyId, { id: user.id, ip });
  }

  private assertCompanyAdmin(user: User) {
    if (!COMPANY_ADMIN_ROLES.includes(user.role)) {
      throw new ForbiddenException(
        'Only admins and HR can manage support access.',
      );
    }
  }
}

function messageOf(error: unknown) {
  const response = (error as { response?: { message?: unknown } })?.response;
  const message = response?.message ?? (error as Error)?.message;
  return typeof message === 'string' && message
    ? message
    : 'This link is not valid or has expired.';
}
