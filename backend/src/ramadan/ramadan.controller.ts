import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { PrayerTimesQueryDto } from '../prayer-times/dto/prayer-times-query.dto';
import type { RamadanStatusDto, RamadanTimesDto } from './ramadan.service';
import { RamadanService } from './ramadan.service';

@Controller('ramadan')
@UseGuards(FirebaseAuthGuard)
export class RamadanController {
  constructor(private readonly service: RamadanService) {}

  @Get('times')
  times(@Query() q: PrayerTimesQueryDto): RamadanTimesDto {
    const date = q.date ? new Date(q.date) : new Date();
    return this.service.times(q.lat, q.lng, date, q.method);
  }

  @Get('status')
  status(): RamadanStatusDto {
    return this.service.status(new Date());
  }
}
