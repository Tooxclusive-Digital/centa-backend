import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  SetMetadata,
} from '@nestjs/common';
import { AssetsRequestService } from './assets-request.service';
import { CreateAssetsRequestDto } from './dto/create-assets-request.dto';
import { UpdateAssetsRequestDto } from './dto/update-assets-request.dto';
import type { User } from 'src/common/types/user.type';
import { BaseController } from 'src/common/interceptor/base.controller';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { TeamScopeService } from 'src/common/team-scope/team-scope.service';

@Controller('asset-requests')
export class AssetsRequestController extends BaseController {
  constructor(
    private readonly assetsRequestService: AssetsRequestService,
    private readonly scope: TeamScopeService,
  ) {
    super();
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['assets.request.manage'])
  create(
    @Body() createAssetsRequestDto: CreateAssetsRequestDto,
    @CurrentUser() user: User,
  ) {
    return this.assetsRequestService.create(createAssetsRequestDto, user);
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['assets.request.read'])
  async findAll(@CurrentUser() user: User) {
    const rows = await this.assetsRequestService.findAll(user.companyId);
    return this.scope.filter(user, 'assets', rows, (row) => row.employeeId);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['assets.request.read'])
  async findOne(@Param('id') id: string, @CurrentUser() user: User) {
    const request = await this.assetsRequestService.findOne(id, user.companyId);
    await this.scope.assertCanSee(user, 'assets', request.employeeId);
    return request;
  }

  @Get('employee/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['assets.request.read'])
  async findByEmployeeId(@Param('id') id: string, @CurrentUser() user: User) {
    await this.scope.assertCanSee(user, 'assets', id);
    return this.assetsRequestService.findByEmployeeId(id);
  }

  @Get(':id/approval-status')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['assets.request.read'])
  getApprovalStatus(@Param('id') id: string, @CurrentUser() user: User) {
    return this.assetsRequestService.checkApprovalStatus(id, user);
  }

  @Patch(':id/approve')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['assets.request.manage'])
  approveExpense(
    @Param('id') id: string,
    @Body('action') action: 'approved' | 'rejected',
    @Body('remarks') remarks: string,
    @CurrentUser() user: User,
  ) {
    return this.assetsRequestService.handleAssetApprovalAction(
      id,
      user,
      action,
      remarks,
    );
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['assets.request.manage'])
  update(
    @Param('id') id: string,
    @Body() updateAssetsRequestDto: UpdateAssetsRequestDto,
    @CurrentUser() user: User,
  ) {
    return this.assetsRequestService.update(id, updateAssetsRequestDto, user);
  }
}
