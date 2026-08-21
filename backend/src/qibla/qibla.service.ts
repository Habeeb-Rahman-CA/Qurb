import { Injectable } from '@nestjs/common';
import { Coordinates, Qibla } from 'adhan';

export interface QiblaDto {
  bearing: number;
  from: { latitude: number; longitude: number };
}

@Injectable()
export class QiblaService {
  bearing(latitude: number, longitude: number): QiblaDto {
    const bearing = Qibla(new Coordinates(latitude, longitude));
    return {
      bearing,
      from: { latitude, longitude },
    };
  }
}
