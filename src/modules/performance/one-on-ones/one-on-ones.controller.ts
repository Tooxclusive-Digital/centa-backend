import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';

import {
  AddAgendaItemDto,
  CreateOneOnOneDto,
  SavePrivateNoteDto,
  UpdateAgendaItemDto,
  UpdateOneOnOneDto,
} from './dto/one-on-ones.dto';
import { OneOnOnesService } from './one-on-ones.service';

// Any login: the service limits each meeting to the two people in it.
const ANYONE = ['employees.read_self'];

@Controller('one-on-ones')
export class OneOnOnesController extends BaseController {
  constructor(private readonly oneOnOnes: OneOnOnesService) {
    super();
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  list(@CurrentUser() user: User) {
    return this.oneOnOnes.list(user);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  create(@CurrentUser() user: User, @Body() dto: CreateOneOnOneDto) {
    return this.oneOnOnes.create(user, dto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  get(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.oneOnOnes.get(user, id);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  update(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateOneOnOneDto,
  ) {
    return this.oneOnOnes.update(user, id, dto);
  }

  @Post(':id/agenda')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  addItem(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AddAgendaItemDto,
  ) {
    return this.oneOnOnes.addItem(user, id, dto);
  }

  @Patch(':id/agenda/:itemId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  updateItem(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
    @Body() dto: UpdateAgendaItemDto,
  ) {
    return this.oneOnOnes.updateItem(user, id, itemId, dto);
  }

  @Delete(':id/agenda/:itemId')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  removeItem(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('itemId', ParseUUIDPipe) itemId: string,
  ) {
    return this.oneOnOnes.removeItem(user, id, itemId);
  }

  @Put(':id/private-note')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', ANYONE)
  savePrivateNote(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SavePrivateNoteDto,
  ) {
    return this.oneOnOnes.savePrivateNote(user, id, dto.body);
  }
}
