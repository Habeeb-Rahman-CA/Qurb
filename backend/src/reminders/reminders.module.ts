import { Module } from '@nestjs/common';
import { NotificationsModule } from '../notifications/notifications.module';
import { PrayerTimesModule } from '../prayer-times/prayer-times.module';
import { RemindersService } from './reminders.service';

@Module({
  imports: [NotificationsModule, PrayerTimesModule],
  providers: [RemindersService],
})
export class RemindersModule {}
