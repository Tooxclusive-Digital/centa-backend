import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';
import { CandidateMessagesService } from './candidate-messages.service';
import { CandidatesService } from './candidates.service';
import { SendCandidateMessageDto } from './dto/candidate-message.dto';

@Controller('candidates')
export class CandidatesController {
  constructor(
    private readonly candidatesService: CandidatesService,
    private readonly messages: CandidateMessagesService,
  ) {}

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

  /** Emails sent to this candidate from CentaHR, newest first. */
  @Get(':id/messages')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['applications.read'])
  listMessages(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.messages.list(user, id);
  }

  @Post(':id/messages')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ['applications.manage'])
  sendMessage(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SendCandidateMessageDto,
  ) {
    return this.messages.send(user, id, dto);
  }
}
