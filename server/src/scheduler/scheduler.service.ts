import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { TicketsService } from '../tickets/tickets.service';

@Injectable()
export class SchedulerService {
  constructor(private tickets: TicketsService) {}

  // Check every hour
  @Cron(CronExpression.EVERY_HOUR)
  async handleCron() {
    await this.tickets.markExpiredAndWarn();
  }
}
