import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface WeatherDto {
  location: { latitude: number; longitude: number; name?: string };
  observedAt: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  condition: string;
  icon: string;
  units: 'metric' | 'imperial' | 'standard';
}

interface OpenWeatherResponse {
  name?: string;
  dt: number;
  main: { temp: number; feels_like: number; humidity: number };
  wind: { speed: number };
  weather: Array<{ main: string; description: string; icon: string }>;
}

@Injectable()
export class WeatherService {
  private readonly logger = new Logger(WeatherService.name);

  constructor(private readonly config: ConfigService) {}

  async current(
    latitude: number,
    longitude: number,
    units: 'metric' | 'imperial' | 'standard' = 'metric',
  ): Promise<WeatherDto> {
    const apiKey = this.config.get<string>('OPENWEATHER_API_KEY');
    if (!apiKey) {
      throw new ServiceUnavailableException(
        'OpenWeather API key not configured',
      );
    }

    const url = new URL('https://api.openweathermap.org/data/2.5/weather');
    url.searchParams.set('lat', String(latitude));
    url.searchParams.set('lon', String(longitude));
    url.searchParams.set('units', units);
    url.searchParams.set('appid', apiKey);

    const res = await fetch(url);
    if (!res.ok) {
      const text = await res.text();
      this.logger.error(`OpenWeather ${res.status}: ${text}`);
      throw new HttpException(
        'Failed to fetch weather',
        HttpStatus.BAD_GATEWAY,
      );
    }

    const body = (await res.json()) as OpenWeatherResponse;
    const w = body.weather[0] ?? { main: '', description: '', icon: '' };

    return {
      location: { latitude, longitude, name: body.name },
      observedAt: new Date(body.dt * 1000).toISOString(),
      temperature: body.main.temp,
      feelsLike: body.main.feels_like,
      humidity: body.main.humidity,
      windSpeed: body.wind.speed,
      condition: w.description || w.main,
      icon: w.icon,
      units,
    };
  }
}
