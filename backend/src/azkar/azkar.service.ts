import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { AzkarProgress } from '../../generated/prisma/client';
import { AzkarPeriod } from '../../generated/prisma/enums';
import { AZKAR, AzkarItem } from './data/azkar.data';
import { UpsertAzkarProgressDto } from './dto/progress.dto';

@Injectable()
export class AzkarService {
  constructor(private readonly prisma: PrismaService) {}

  content(period: AzkarPeriod): AzkarItem[] {
    return AZKAR[period];
  }

  upsertProgress(
    userId: string,
    dto: UpsertAzkarProgressDto,
  ): Promise<AzkarProgress> {
    const date = startOfUtcDay(dto.date);
    return this.prisma.azkarProgress.upsert({
      where: {
        userId_period_date: { userId, period: dto.period, date },
      },
      create: {
        userId,
        period: dto.period,
        date,
        completed: dto.completed ?? true,
      },
      update: {
        completed: dto.completed ?? true,
      },
    });
  }

  history(userId: string, days = 30): Promise<AzkarProgress[]> {
    const since = startOfUtcDay(new Date());
    since.setUTCDate(since.getUTCDate() - (days - 1));
    return this.prisma.azkarProgress.findMany({
      where: { userId, date: { gte: since } },
      orderBy: { date: 'desc' },
    });
  }
}

function startOfUtcDay(d: Date): Date {
  const c = new Date(d);
  c.setUTCHours(0, 0, 0, 0);
  return c;
}
