import {
  Body,
  Controller,
  Get,
  Patch,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import { AssetsSettingsService } from './assets-settings.service';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { BaseController } from 'src/common/interceptor/base.controller';

@Controller('asset-settings')
@UseGuards(JwtAuthGuard)
@SetMetadata('permissions', ['assets.manage'])
export class AssetsSettingsController extends BaseController {
  constructor(private readonly assetsSettingsService: AssetsSettingsService) {
    super();
  }

  @Get('')
  async getAssetSettings(@CurrentUser() user: User) {
    return this.assetsSettingsService.getAssetSettings(user.companyId);
  }

  @Patch('update-asset-setting')
  async updateAssetSetting(
    @CurrentUser() user: User,
    @Body('key') key: string,
    @Body('value') value: any,
  ) {
    return this.assetsSettingsService.updateAssetSetting(
      user.companyId,
      key,
      value,
    );
  }
}
