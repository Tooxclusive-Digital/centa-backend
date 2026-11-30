import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Ip,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Query,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';

import { ConnectQueryDto } from '../dto/integrations.dto';
import {
  ConfirmMatchesDto,
  GrantAccessDto,
  ResolvePromptDto,
  SetPatternDto,
  SuggestionsDto,
} from '../dto/salescenta.dto';
import { SalesCentaService } from './salescenta.service';

/**
 * Settings > Integrations > SalesCenta, and the questions asked where HR
 * already works (hire form, bulk upload, profile). Connecting, matching and
 * corrections need `integrations.manage`; whoever adds staff
 * (`employees.manage`) can also answer "Will they use SalesCenta?".
 */
@Controller('integrations/salescenta')
@UseGuards(JwtAuthGuard)
export class SalesCentaController extends BaseController {
  constructor(private readonly salescenta: SalesCentaService) {
    super();
  }

  // ------------------------------------------------------------- connect

  @Get()
  @SetMetadata('permissions', ['integrations.read'])
  status(@CurrentUser() user: User) {
    return this.salescenta.status(user);
  }

  @Get('connect')
  @SetMetadata('permissions', ['integrations.manage'])
  connect(@CurrentUser() user: User, @Query() query: ConnectQueryDto) {
    return this.salescenta.connectUrl(user, query.returnTo);
  }

  @Delete()
  @SetMetadata('permissions', ['integrations.manage'])
  disconnect(@CurrentUser() user: User, @Ip() ip: string) {
    return this.salescenta.disconnect(user, ip);
  }

  // ------------------------------------------------------------ matching

  @Get('matches')
  @SetMetadata('permissions', ['integrations.manage'])
  matches(@CurrentUser() user: User) {
    return this.salescenta.matches(user);
  }

  @Post('matches')
  @HttpCode(200)
  @SetMetadata('permissions', ['integrations.manage'])
  confirmMatches(@CurrentUser() user: User, @Body() body: ConfirmMatchesDto) {
    return this.salescenta.confirmMatches(user, body);
  }

  // -------------------------------------------------- access, in the moment

  /** Whether to ask about SalesCenta, and its stores and roles. */
  @Get('options')
  @SetMetadata('anyPermissions', ['integrations.read', 'employees.manage'])
  options(@CurrentUser() user: User) {
    return this.salescenta.options(user);
  }

  /** A POST, so a big upload's IDs fit (a GET's address has a size limit). */
  @Post('suggestions')
  @HttpCode(200)
  @SetMetadata('anyPermissions', ['integrations.manage', 'employees.manage'])
  suggestions(@CurrentUser() user: User, @Body() body: SuggestionsDto) {
    return this.salescenta.suggestions(user, [...new Set(body.employeeIds)]);
  }

  @Post('access')
  @HttpCode(200)
  @SetMetadata('anyPermissions', ['integrations.manage', 'employees.manage'])
  grantAccess(@CurrentUser() user: User, @Body() body: GrantAccessDto) {
    return this.salescenta.grantAccess(user, body);
  }

  @Get('people/:employeeId')
  @SetMetadata('anyPermissions', ['integrations.read', 'employees.manage'])
  person(
    @CurrentUser() user: User,
    @Param('employeeId', ParseUUIDPipe) employeeId: string,
  ) {
    return this.salescenta.person(user, employeeId);
  }

  // ------------------------------------------------- promotions and moves

  @Get('prompts')
  @SetMetadata('anyPermissions', ['integrations.manage', 'employees.manage'])
  prompts(@CurrentUser() user: User) {
    return this.salescenta.prompts(user);
  }

  @Post('prompts/:id')
  @HttpCode(200)
  @SetMetadata('anyPermissions', ['integrations.manage', 'employees.manage'])
  resolvePrompt(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: ResolvePromptDto,
  ) {
    return this.salescenta.resolvePrompt(user, id, body.accept);
  }

  // ------------------------------------------------------------- learned

  @Get('learned')
  @SetMetadata('permissions', ['integrations.read'])
  learned(@CurrentUser() user: User) {
    return this.salescenta.learned(user);
  }

  @Put('learned/:jobRoleId')
  @SetMetadata('permissions', ['integrations.manage'])
  setPattern(
    @CurrentUser() user: User,
    @Param('jobRoleId', ParseUUIDPipe) jobRoleId: string,
    @Body() body: SetPatternDto,
  ) {
    return this.salescenta.setPattern(user, jobRoleId, body);
  }

  // ------------------------------------------------------------- support

  /** Checks everything now, as the nightly run does. */
  @Post('reconcile')
  @HttpCode(200)
  @SetMetadata('permissions', ['integrations.manage'])
  reconcile(@CurrentUser() user: User) {
    return this.salescenta.reconcile(user.companyId);
  }
}
