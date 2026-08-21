import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { AzkarModule } from './azkar/azkar.module';
import { DevicesModule } from './devices/devices.module';
import { MosquesModule } from './mosques/mosques.module';
import { NotificationsModule } from './notifications/notifications.module';
import { PrayerLogsModule } from './prayer-logs/prayer-logs.module';
import { PrayerTimesModule } from './prayer-times/prayer-times.module';
import { PrismaModule } from './prisma/prisma.module';
import { QiblaModule } from './qibla/qibla.module';
import { RamadanModule } from './ramadan/ramadan.module';
import { RemindersModule } from './reminders/reminders.module';
import { TasbeehModule } from './tasbeeh/tasbeeh.module';
import { UsersModule } from './users/users.module';
import { WeatherModule } from './weather/weather.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    PrismaModule,
    UsersModule,
    AuthModule,
    NotificationsModule,
    PrayerTimesModule,
    QiblaModule,
    DevicesModule,
    PrayerLogsModule,
    RamadanModule,
    TasbeehModule,
    AzkarModule,
    MosquesModule,
    WeatherModule,
    RemindersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
