import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface MosqueResult {
  id: string;
  name: string;
  address?: string;
  location: { latitude: number; longitude: number };
  rating?: number;
  userRatingsTotal?: number;
  openNow?: boolean;
  distanceMeters?: number;
}

interface PlaceApiPlace {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  location?: { latitude: number; longitude: number };
  rating?: number;
  userRatingCount?: number;
  currentOpeningHours?: { openNow?: boolean };
}

@Injectable()
export class MosquesService {
  private readonly logger = new Logger(MosquesService.name);

  constructor(private readonly config: ConfigService) {}

  async nearby(
    latitude: number,
    longitude: number,
    radius = 5000,
  ): Promise<MosqueResult[]> {
    const apiKey = this.config.get<string>('GOOGLE_PLACES_API_KEY');
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'Google Places API key not configured',
      );
    }

    const res = await fetch(
      'https://places.googleapis.com/v1/places:searchNearby',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask':
            'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.userRatingCount,places.currentOpeningHours.openNow',
        },
        body: JSON.stringify({
          includedTypes: ['mosque'],
          maxResultCount: 20,
          locationRestriction: {
            circle: {
              center: { latitude, longitude },
              radius,
            },
          },
        }),
      },
    );

    if (!res.ok) {
      const text = await res.text();
      this.logger.error(`Places API ${res.status}: ${text}`);
      throw new HttpException(
        'Failed to fetch nearby mosques',
        HttpStatus.BAD_GATEWAY,
      );
    }

    const body = (await res.json()) as { places?: PlaceApiPlace[] };
    const places = body.places ?? [];

    return places.map((p) => {
      const loc = p.location ?? { latitude: 0, longitude: 0 };
      return {
        id: p.id,
        name: p.displayName?.text ?? 'Mosque',
        address: p.formattedAddress,
        location: loc,
        rating: p.rating,
        userRatingsTotal: p.userRatingCount,
        openNow: p.currentOpeningHours?.openNow,
        distanceMeters: haversineMeters(
          latitude,
          longitude,
          loc.latitude,
          loc.longitude,
        ),
      };
    });
  }
}

function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371000;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
