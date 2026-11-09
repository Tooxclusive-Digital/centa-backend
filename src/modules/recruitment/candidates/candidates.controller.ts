import { Controller, Get, Query, SetMetadata, UseGuards } from '@nestjs/common';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { CandidatesService } from './candidates.service';

@Controller('candidates')
export class CandidatesController {
  constructor(private readonly candidatesService: CandidatesService) {}

  @Get()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['applications.read'])
  findAll(
    @CurrentUser() user: User,
    @Query('search') search?: string,
    @Query('limit') limit?: string,
    @Query('offset') offset?: string,
    @Query('sortBy') sortBy?: string,
    @Query('sortDirection') sortDirection?: 'asc' | 'desc',
  ) {
    return this.candidatesService.findAll(user.companyId, {
      search,
      limit: Number(limit) || undefined,
      offset: Number(offset) || undefined,
      sortBy,
      sortDirection,
    });
  }
}
