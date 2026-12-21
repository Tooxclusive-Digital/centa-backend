import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { SendNewsletterDto } from 'src/modules/notification/dto/newsletter-recipient.dto';
import { NewsletterEmailService } from 'src/modules/notification/services/newsletter-email.service';
import { PlatformAuthGuard } from './guards/platform-auth.guard';

/** Centa's own marketing email, sent by platform admins. */
@Controller('email-newsletter')
@UseGuards(PlatformAuthGuard)
export class PlatformNewsletterController {
  constructor(private readonly newsletter: NewsletterEmailService) {}

  @Post()
  @HttpCode(HttpStatus.ACCEPTED)
  async send(@Body() dto: SendNewsletterDto) {
    await this.newsletter.sendNewsletter(dto.recipients, {
      campaignName: 'sept_launch',
    });
    return { status: 'sent' };
  }
}
