import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { PrayerTimesQueryDto } from './dto/prayer-times-query.dto';
import type {
  NextPrayerDto,
  PrayerScheduleDto,
} from './prayer-times.service';
import { PrayerTimesService } from './prayer-times.service';

@Controller('prayer-times')
@UseGuards(FirebaseAuthGuard)
export class PrayerTimesController {
  constructor(private readonly service: PrayerTimesService) {}

  @Get()
  forDate(@Query() q: PrayerTimesQueryDto): PrayerScheduleDto {
    const date = q.date ? new Date(q.date) : new Date();
    return this.service.computeForDate(q.lat, q.lng, date, q.method);
  }

  @Get('next')
  next(@Query() q: PrayerTimesQueryDto): NextPrayerDto {
    return this.service.nextPrayer(q.lat, q.lng, new Date(), q.method);
  }
}
