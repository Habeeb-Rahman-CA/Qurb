import { Injectable } from '@nestjs/common';
import { CalculationMethod } from '../../generated/prisma/enums';
import { PrayerTimesService } from '../prayer-times/prayer-times.service';

export interface RamadanTimesDto {
  date: string;
  hijri: { year: number; month: number; day: number };
  isRamadan: boolean;
  suhoorEnd: string;
  iftar: string;
}

export interface RamadanStatusDto {
  isRamadan: boolean;
  hijri: { year: number; month: number; day: number };
  dayOfRamadan: number | null;
}

@Injectable()
export class RamadanService {
  constructor(private readonly prayerTimes: PrayerTimesService) {}

  times(
    latitude: number,
    longitude: number,
    date: Date,
    method: CalculationMethod = 'MWL',
  ): RamadanTimesDto {
    const schedule = this.prayerTimes.computeForDate(
      latitude,
      longitude,
      date,
      method,
    );
    const hijri = toHijri(date);
    return {
      date: schedule.date,
      hijri,
      isRamadan: hijri.month === 9,
      suhoorEnd: schedule.times.fajr,
      iftar: schedule.times.maghrib,
    };
  }

  status(date: Date): RamadanStatusDto {
    const hijri = toHijri(date);
    return {
      isRamadan: hijri.month === 9,
      hijri,
      dayOfRamadan: hijri.month === 9 ? hijri.day : null,
    };
  }
}

function toHijri(date: Date): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    timeZone: 'UTC',
  }).formatToParts(date);

  const get = (t: string) => {
    const p = parts.find((x) => x.type === t)?.value ?? '0';
    return parseInt(p, 10);
  };

  return { year: get('year'), month: get('month'), day: get('day') };
}
