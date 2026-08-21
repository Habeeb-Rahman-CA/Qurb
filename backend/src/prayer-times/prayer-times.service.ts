import { Injectable } from '@nestjs/common';
import {
  CalculationMethod as AdhanMethod,
  CalculationParameters,
  Coordinates,
  PrayerTimes,
} from 'adhan';
import { CalculationMethod } from '../../generated/prisma/enums';

export interface PrayerScheduleDto {
  date: string;
  method: CalculationMethod;
  coordinates: { latitude: number; longitude: number };
  times: {
    fajr: string;
    sunrise: string;
    dhuhr: string;
    asr: string;
    maghrib: string;
    isha: string;
  };
}

export interface NextPrayerDto {
  prayer: 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'none';
  time: string | null;
  msUntil: number | null;
}

@Injectable()
export class PrayerTimesService {
  computeForDate(
    latitude: number,
    longitude: number,
    date: Date,
    method: CalculationMethod = 'MWL',
  ): PrayerScheduleDto {
    const times = this.buildPrayerTimes(latitude, longitude, date, method);

    return {
      date: date.toISOString().slice(0, 10),
      method,
      coordinates: { latitude, longitude },
      times: {
        fajr: times.fajr.toISOString(),
        sunrise: times.sunrise.toISOString(),
        dhuhr: times.dhuhr.toISOString(),
        asr: times.asr.toISOString(),
        maghrib: times.maghrib.toISOString(),
        isha: times.isha.toISOString(),
      },
    };
  }

  nextPrayer(
    latitude: number,
    longitude: number,
    now: Date,
    method: CalculationMethod = 'MWL',
  ): NextPrayerDto {
    const today = this.buildPrayerTimes(latitude, longitude, now, method);

    const upcoming = today.nextPrayer(now);
    if (upcoming !== 'none') {
      const t = today.timeForPrayer(upcoming);
      if (t) {
        return {
          prayer: upcoming as NextPrayerDto['prayer'],
          time: t.toISOString(),
          msUntil: t.getTime() - now.getTime(),
        };
      }
    }

    const tomorrow = new Date(now);
    tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    const nextDay = this.buildPrayerTimes(
      latitude,
      longitude,
      tomorrow,
      method,
    );
    return {
      prayer: 'fajr',
      time: nextDay.fajr.toISOString(),
      msUntil: nextDay.fajr.getTime() - now.getTime(),
    };
  }

  private buildPrayerTimes(
    latitude: number,
    longitude: number,
    date: Date,
    method: CalculationMethod,
  ): PrayerTimes {
    const params = this.paramsFor(method);
    return new PrayerTimes(new Coordinates(latitude, longitude), date, params);
  }

  private paramsFor(method: CalculationMethod): CalculationParameters {
    switch (method) {
      case 'MWL':
        return AdhanMethod.MuslimWorldLeague();
      case 'ISNA':
        return AdhanMethod.NorthAmerica();
      case 'EGYPT':
        return AdhanMethod.Egyptian();
      case 'MAKKAH':
        return AdhanMethod.UmmAlQura();
      case 'KARACHI':
        return AdhanMethod.Karachi();
      case 'TEHRAN':
      case 'JAFARI':
        return AdhanMethod.Tehran();
    }
  }
}
