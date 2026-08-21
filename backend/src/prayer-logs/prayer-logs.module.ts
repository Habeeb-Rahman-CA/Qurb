import { Module } from '@nestjs/common';
import { PrayerLogsController } from './prayer-logs.controller';
import { PrayerLogsService } from './prayer-logs.service';

@Module({
  controllers: [PrayerLogsController],
  providers: [PrayerLogsService],
  exports: [PrayerLogsService],
})
export class PrayerLogsModule {}
