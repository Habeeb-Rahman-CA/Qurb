import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { PrayerLog, User } from '../../generated/prisma/client';
import { CreatePrayerLogDto } from './dto/create-prayer-log.dto';
import { PrayerLogsQueryDto } from './dto/prayer-logs-query.dto';
import type { StreaksSummary } from './prayer-logs.service';
import { PrayerLogsService } from './prayer-logs.service';

@Controller('prayer-logs')
@UseGuards(FirebaseAuthGuard)
export class PrayerLogsController {
  constructor(private readonly service: PrayerLogsService) {}

  @Post()
  create(
    @CurrentUser() user: User,
    @Body() dto: CreatePrayerLogDto,
  ): Promise<PrayerLog> {
    return this.service.create(user.id, dto);
  }

  @Get()
  list(
    @CurrentUser() user: User,
    @Query() q: PrayerLogsQueryDto,
  ): Promise<PrayerLog[]> {
    return this.service.list(user.id, q);
  }

  @Get('streaks')
  streaks(@CurrentUser() user: User): Promise<StreaksSummary> {
    return this.service.streaks(user.id);
  }
}
