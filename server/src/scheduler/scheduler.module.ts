import { Module } from '@nestjs/common';
import { TicketsModule } from '../tickets/tickets.module';
import { SchedulerService } from './scheduler.service';

@Module({
  imports: [TicketsModule],
  providers: [SchedulerService],
})
export class SchedulerModule {}
