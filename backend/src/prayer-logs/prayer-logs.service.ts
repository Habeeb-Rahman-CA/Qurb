import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { PrayerLog } from '../../generated/prisma/client';
import { Prayer } from '../../generated/prisma/enums';
import { CreatePrayerLogDto } from './dto/create-prayer-log.dto';
import { PrayerLogsQueryDto } from './dto/prayer-logs-query.dto';

const PRAYERS: Prayer[] = ['FAJR', 'DHUHR', 'ASR', 'MAGHRIB', 'ISHA'];

export interface PrayerStreak {
  prayer: Prayer;
  current: number;
  longest: number;
}

export interface StreaksSummary {
  overallCurrent: number;
  overallLongest: number;
  perPrayer: PrayerStreak[];
}

@Injectable()
export class PrayerLogsService {
  constructor(private readonly prisma: PrismaService) {}

  create(userId: string, dto: CreatePrayerLogDto): Promise<PrayerLog> {
    return this.prisma.prayerLog.upsert({
      where: {
        userId_prayer_prayedAt: {
          userId,
          prayer: dto.prayer,
          prayedAt: dto.prayedAt,
        },
      },
      create: {
        userId,
        prayer: dto.prayer,
        prayedAt: dto.prayedAt,
        onTime: dto.onTime ?? true,
      },
      update: {
        onTime: dto.onTime ?? true,
      },
    });
  }

  list(userId: string, q: PrayerLogsQueryDto): Promise<PrayerLog[]> {
    return this.prisma.prayerLog.findMany({
      where: {
        userId,
        prayer: q.prayer,
        prayedAt: {
          gte: q.from,
          lte: q.to,
        },
      },
      orderBy: { prayedAt: 'desc' },
      take: 500,
    });
  }

  async streaks(userId: string): Promise<StreaksSummary> {
    const since = new Date();
    since.setUTCDate(since.getUTCDate() - 365);

    const logs = await this.prisma.prayerLog.findMany({
      where: { userId, prayedAt: { gte: since } },
      orderBy: { prayedAt: 'asc' },
      select: { prayer: true, prayedAt: true },
    });

    const byPrayer = new Map<Prayer, Set<string>>();
    for (const p of PRAYERS) byPrayer.set(p, new Set());
    for (const log of logs) {
      byPrayer.get(log.prayer)?.add(dayKey(log.prayedAt));
    }

    const perPrayer: PrayerStreak[] = PRAYERS.map((prayer) =>
      streakForDays(prayer, byPrayer.get(prayer) ?? new Set()),
    );

    const allDays = new Set<string>();
    for (const set of byPrayer.values()) {
      for (const d of set) allDays.add(d);
    }
    const daysWithAllFive = new Set<string>();
    for (const day of allDays) {
      if (PRAYERS.every((p) => byPrayer.get(p)?.has(day))) {
        daysWithAllFive.add(day);
      }
    }

    const overall = countStreak(daysWithAllFive);
    return {
      overallCurrent: overall.current,
      overallLongest: overall.longest,
      perPrayer,
    };
  }
}

function dayKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function streakForDays(prayer: Prayer, days: Set<string>): PrayerStreak {
  const { current, longest } = countStreak(days);
  return { prayer, current, longest };
}

function countStreak(days: Set<string>): { current: number; longest: number } {
  if (days.size === 0) return { current: 0, longest: 0 };

  const sorted = [...days].sort();
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (isNextDay(sorted[i - 1], sorted[i])) {
      run++;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const today = dayKey(new Date());
  const yesterday = dayKey(new Date(Date.now() - 86_400_000));
  const last = sorted[sorted.length - 1];

  let current = 0;
  if (last === today || last === yesterday) {
    current = 1;
    for (let i = sorted.length - 2; i >= 0; i--) {
      if (isNextDay(sorted[i], sorted[i + 1])) current++;
      else break;
    }
  }

  return { current, longest };
}

function isNextDay(a: string, b: string): boolean {
  const t = new Date(a + 'T00:00:00Z').getTime();
  return dayKey(new Date(t + 86_400_000)) === b;
}
