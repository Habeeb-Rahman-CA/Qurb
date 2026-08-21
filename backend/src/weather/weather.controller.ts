import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { WeatherQueryDto } from './dto/weather-query.dto';
import type { WeatherDto } from './weather.service';
import { WeatherService } from './weather.service';

@Controller('weather')
@UseGuards(FirebaseAuthGuard)
export class WeatherController {
  constructor(private readonly service: WeatherService) {}

  @Get()
  current(@Query() q: WeatherQueryDto): Promise<WeatherDto> {
    return this.service.current(q.lat, q.lng, q.units);
  }
}
