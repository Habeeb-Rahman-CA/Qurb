import { Module } from '@nestjs/common';
import { PrayerTimesModule } from '../prayer-times/prayer-times.module';
import { RamadanController } from './ramadan.controller';
import { RamadanService } from './ramadan.service';

@Module({
  imports: [PrayerTimesModule],
  controllers: [RamadanController],
  providers: [RamadanService],
  exports: [RamadanService],
})
export class RamadanModule {}
