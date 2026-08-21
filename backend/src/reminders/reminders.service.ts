import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { PrayerTimesService } from '../prayer-times/prayer-times.service';
import type { User, Device } from '../../generated/prisma/client';
import { Prayer } from '../../generated/prisma/enums';

const PRAYERS: Prayer[] = ['FAJR', 'DHUHR', 'ASR', 'MAGHRIB', 'ISHA'];

@Injectable()
export class RemindersService {
  private readonly logger = new Logger(RemindersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly prayerTimes: PrayerTimesService,
  ) {}

  @Cron(CronExpression.EVERY_MINUTE)
  async dispatchPrayerReminders(): Promise<void> {
    if (!this.notifications.isEnabled()) return;

    const now = new Date();
    const users = await this.usersWithLocationAndDevices();

    for (const user of users) {
      if (user.latitude == null || user.longitude == null) continue;

      const schedule = this.prayerTimes.computeForDate(
        user.latitude,
        user.longitude,
        now,
        user.calcMethod,
      );

      for (const prayer of PRAYERS) {
        const time = new Date(
          schedule.times[prayer.toLowerCase() as keyof typeof schedule.times],
        );
        if (!withinNextMinute(now, time)) continue;

        const key = `${schedule.date}_${prayer}`;
        if (await this.alreadySent(user.id, 'PRAYER', key)) continue;

        for (const device of user.devices) {
          await this.trySend(device.fcmToken, {
            title: `${prayer[0]}${prayer.slice(1).toLowerCase()} time`,
            body: `It's time for ${prayer[0]}${prayer.slice(1).toLowerCase()} prayer.`,
            data: { prayer, scheduledFor: time.toISOString() },
          });
        }

        await this.markSent(user.id, 'PRAYER', key);
      }
    }
  }

  @Cron(CronExpression.EVERY_HOUR)
  async dispatchWeeklyReminders(): Promise<void> {
    if (!this.notifications.isEnabled()) return;

    const users = await this.usersWithLocationAndDevices();
    const nowUtc = new Date();

    for (const user of users) {
      const local = inTimezone(nowUtc, user.timezone);
      const localDayKey = localDateKey(nowUtc, user.timezone);

      // Thursday 20:00 local → Jummah reminder
      if (local.weekday === 4 && local.hour === 20) {
        await this.sendOnce(user, 'JUMMAH', localDayKey, {
          title: 'Jummah tomorrow',
          body: 'Prepare for Jummah — recite Surah Al-Kahf and make dua.',
          data: { kind: 'JUMMAH' },
        });
      }

      // Friday 06:00 local → Al-Kahf reminder
      if (local.weekday === 5 && local.hour === 6) {
        await this.sendOnce(user, 'AL_KAHF', localDayKey, {
          title: 'Recite Surah Al-Kahf',
          body: 'Reciting Surah Al-Kahf on Friday brings light between the two Jumu`ahs.',
          data: { kind: 'AL_KAHF' },
        });
      }
    }
  }

  private async sendOnce(
    user: UserWithDevices,
    kind: 'PRAYER' | 'JUMMAH' | 'AL_KAHF',
    key: string,
    msg: { title: string; body: string; data: Record<string, string> },
  ): Promise<void> {
    if (await this.alreadySent(user.id, kind, key)) return;
    for (const device of user.devices) {
      await this.trySend(device.fcmToken, msg);
    }
    await this.markSent(user.id, kind, key);
  }

  private async trySend(
    token: string,
    msg: { title: string; body: string; data?: Record<string, string> },
  ): Promise<void> {
    try {
      await this.notifications.send(token, msg);
    } catch (err) {
      this.logger.warn(`FCM send failed: ${(err as Error).message}`);
    }
  }

  private usersWithLocationAndDevices(): Promise<UserWithDevices[]> {
    return this.prisma.user.findMany({
      where: {
        latitude: { not: null },
        longitude: { not: null },
        devices: { some: {} },
      },
      include: { devices: true },
    });
  }

  private async alreadySent(
    userId: string,
    kind: 'PRAYER' | 'JUMMAH' | 'AL_KAHF',
    key: string,
  ): Promise<boolean> {
    const row = await this.prisma.reminderSent.findUnique({
      where: { userId_kind_key: { userId, kind, key } },
    });
    return row !== null;
  }

  private markSent(
    userId: string,
    kind: 'PRAYER' | 'JUMMAH' | 'AL_KAHF',
    key: string,
  ): Promise<unknown> {
    return this.prisma.reminderSent.create({
      data: { userId, kind, key },
    });
  }
}

type UserWithDevices = User & { devices: Device[] };

function withinNextMinute(now: Date, target: Date): boolean {
  const diff = target.getTime() - now.getTime();
  return diff >= 0 && diff < 60_000;
}

function inTimezone(
  date: Date,
  tz: string,
): { weekday: number; hour: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'short',
    hour: 'numeric',
    hour12: false,
  }).formatToParts(date);

  const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Sun';
  const hourStr = parts.find((p) => p.type === 'hour')?.value ?? '0';
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  return {
    weekday: weekdayMap[weekdayStr] ?? 0,
    hour: parseInt(hourStr, 10) % 24,
  };
}

function localDateKey(date: Date, tz: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const y = parts.find((p) => p.type === 'year')?.value;
  const m = parts.find((p) => p.type === 'month')?.value;
  const d = parts.find((p) => p.type === 'day')?.value;
  return `${y}-${m}-${d}`;
}
