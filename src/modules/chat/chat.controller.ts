import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  SetMetadata,
  UseGuards,
} from '@nestjs/common';

import { BaseController } from 'src/common/interceptor/base.controller';
import type { User } from 'src/common/types/user.type';
import { CurrentUser } from 'src/modules/auth/decorator/current-user.decorator';
import { JwtAuthGuard } from 'src/modules/auth/guards/jwt-auth.guard';

import { ChatPeopleService } from './chat-people.service';
import { chatChannel, ChatRealtimeService } from './chat-realtime.service';
import { ChatReportsService, HANDLES_REPORTS } from './chat-reports.service';
import { ChatSafetyService } from './chat-safety.service';
import { ChatService } from './chat.service';
import {
  AcceptChatRulesDto,
  AddChatMembersDto,
  BlockPersonDto,
  ChatMessagesQueryDto,
  ChatPeopleQueryDto,
  ChatRealtimeAuthDto,
  ChatReportsQueryDto,
  CreateGroupChatDto,
  EditChatMessageDto,
  MuteChatDto,
  RenameChatDto,
  ReportChatMessageDto,
  ReportPersonDto,
  SendChatMessageDto,
  UploadChatAttachmentDto,
  StartDirectChatDto,
  UpdateChatReportDto,
} from './dto/chat.dto';

/**
 * Staff chat. Open to everyone signed in who works here; each route checks
 * you're in the chat. Reports are HR's.
 */
@Controller('chat')
export class ChatController extends BaseController {
  constructor(
    private readonly chat: ChatService,
    private readonly reports: ChatReportsService,
    private readonly people: ChatPeopleService,
    private readonly realtime: ChatRealtimeService,
    private readonly safety: ChatSafetyService,
  ) {
    super();
  }

  /** People you can start a chat with. */
  @Get('people')
  @UseGuards(JwtAuthGuard)
  directory(@CurrentUser() user: User, @Query() q: ChatPeopleQueryDto) {
    return this.chat.directory(user, q.search);
  }

  /** Tells HR about a person, in your own words. */
  @Post('people/:userId/report')
  @UseGuards(JwtAuthGuard)
  reportPerson(
    @CurrentUser() user: User,
    @Param('userId', ParseUUIDPipe) userId: string,
    @Body() dto: ReportPersonDto,
  ) {
    return this.reports.reportPerson(user, userId, dto.reason);
  }

  /** The rules for messages and comments, and when you agreed to them. */
  @Get('rules')
  @UseGuards(JwtAuthGuard)
  rules(@CurrentUser() user: User) {
    return this.safety.rules(user);
  }

  @Post('rules/accept')
  @UseGuards(JwtAuthGuard)
  acceptRules(@CurrentUser() user: User, @Body() dto: AcceptChatRulesDto) {
    return this.safety.acceptRules(user, dto.version);
  }

  /** People you've blocked. Only you can see this. */
  @Get('blocks')
  @UseGuards(JwtAuthGuard)
  blocks(@CurrentUser() user: User) {
    return this.safety.blocks(user);
  }

  @Post('blocks')
  @UseGuards(JwtAuthGuard)
  block(@CurrentUser() user: User, @Body() dto: BlockPersonDto) {
    return this.safety.block(user, dto.userId);
  }

  @Delete('blocks/:userId')
  @UseGuards(JwtAuthGuard)
  unblock(
    @CurrentUser() user: User,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.safety.unblock(user, userId);
  }

  @Get('unread')
  @UseGuards(JwtAuthGuard)
  unread(@CurrentUser() user: User) {
    return this.chat.unread(user);
  }

  @Get('conversations')
  @UseGuards(JwtAuthGuard)
  list(@CurrentUser() user: User) {
    return this.chat.list(user);
  }

  @Post('conversations/direct')
  @UseGuards(JwtAuthGuard)
  startDirect(@CurrentUser() user: User, @Body() dto: StartDirectChatDto) {
    return this.chat.startDirect(user, dto.userId);
  }

  @Post('conversations/group')
  @UseGuards(JwtAuthGuard)
  createGroup(@CurrentUser() user: User, @Body() dto: CreateGroupChatDto) {
    return this.chat.createGroup(user, dto);
  }

  @Get('conversations/:id')
  @UseGuards(JwtAuthGuard)
  get(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.chat.get(user, id);
  }

  @Patch('conversations/:id')
  @UseGuards(JwtAuthGuard)
  rename(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: RenameChatDto,
  ) {
    return this.chat.rename(user, id, dto.name);
  }

  @Post('conversations/:id/members')
  @UseGuards(JwtAuthGuard)
  addMembers(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: AddChatMembersDto,
  ) {
    return this.chat.addMembers(user, id, dto);
  }

  /** Your own id to leave; someone else's to take them out. */
  @Delete('conversations/:id/members/:userId')
  @UseGuards(JwtAuthGuard)
  removeMember(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.chat.removeMember(user, id, userId);
  }

  @Post('conversations/:id/read')
  @UseGuards(JwtAuthGuard)
  markRead(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.chat.markRead(user, id);
  }

  @Patch('conversations/:id/mute')
  @UseGuards(JwtAuthGuard)
  mute(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: MuteChatDto,
  ) {
    return this.chat.mute(user, id, dto.muted);
  }

  @Get('conversations/:id/messages')
  @UseGuards(JwtAuthGuard)
  messages(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Query() q: ChatMessagesQueryDto,
  ) {
    return this.chat.messages(user, id, q);
  }

  @Post('conversations/:id/messages')
  @UseGuards(JwtAuthGuard)
  send(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: SendChatMessageDto,
  ) {
    return this.chat.send(user, id, dto);
  }

  /** A photo or document to send next in this chat. */
  @Post('conversations/:id/attachments')
  @UseGuards(JwtAuthGuard)
  uploadAttachment(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UploadChatAttachmentDto,
  ) {
    return this.chat.uploadAttachment(user, id, dto);
  }

  /** A fresh link to open a file, for anyone who can see its message. */
  @Get('attachments/:id')
  @UseGuards(JwtAuthGuard)
  attachment(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.chat.attachmentLink(user, id);
  }

  @Patch('messages/:id')
  @UseGuards(JwtAuthGuard)
  edit(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: EditChatMessageDto,
  ) {
    return this.chat.edit(user, id, dto.body);
  }

  @Delete('messages/:id')
  @UseGuards(JwtAuthGuard)
  remove(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.chat.remove(user, id);
  }

  @Post('messages/:id/report')
  @UseGuards(JwtAuthGuard)
  report(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: ReportChatMessageDto,
  ) {
    return this.reports.report(user, id, dto.reason);
  }

  @Get('reports')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', HANDLES_REPORTS)
  listReports(@CurrentUser() user: User, @Query() q: ChatReportsQueryDto) {
    return this.reports.list(user, q.status);
  }

  @Patch('reports/:id')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', HANDLES_REPORTS)
  updateReport(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateChatReportDto,
  ) {
    return this.reports.update(user, id, dto.status);
  }

  /** Takes a reported message or comment down for everyone. */
  @Delete('reports/:id/content')
  @UseGuards(JwtAuthGuard)
  @SetMetadata('permissions', HANDLES_REPORTS)
  removeReported(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.reports.removeContent(user, id);
  }

  /** Lets pusher-js join your own private channel, and no one else's. */
  @Post('realtime/auth')
  @UseGuards(JwtAuthGuard)
  async authorize(@CurrentUser() user: User, @Body() dto: ChatRealtimeAuthDto) {
    if (dto.channelName !== chatChannel(user.id)) {
      throw new ForbiddenException('That isn’t your channel.');
    }
    await this.people.assertCanChat(user);
    return this.realtime.authorize(dto.socketId, dto.channelName);
  }
}
