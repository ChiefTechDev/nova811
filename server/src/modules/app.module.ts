import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { ScheduleModule } from '@nestjs/schedule';

import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';
import { TicketsModule } from '../tickets/tickets.module';
import { AlertsModule } from '../alerts/alerts.module';
import { SchedulerModule } from '../scheduler/scheduler.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGO_URI!),
    ScheduleModule.forRoot(),
    UsersModule,
    AuthModule,
    TicketsModule,
    AlertsModule,
    SchedulerModule
  ],
})
export class AppModule {}
