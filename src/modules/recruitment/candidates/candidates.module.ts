import { Module } from '@nestjs/common';
import { NotificationModule } from 'src/modules/notification/notification.module';
import { CandidateMessagesService } from './candidate-messages.service';
import { CandidatesService } from './candidates.service';
import { CandidatesController } from './candidates.controller';

@Module({
  imports: [NotificationModule],
  controllers: [CandidatesController],
  providers: [CandidatesService, CandidateMessagesService],
  exports: [CandidateMessagesService],
})
export class CandidatesModule {}
