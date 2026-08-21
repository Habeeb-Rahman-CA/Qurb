import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { QiblaQueryDto } from './dto/qibla-query.dto';
import type { QiblaDto } from './qibla.service';
import { QiblaService } from './qibla.service';

@Controller('qibla')
@UseGuards(FirebaseAuthGuard)
export class QiblaController {
  constructor(private readonly service: QiblaService) {}

  @Get()
  bearing(@Query() q: QiblaQueryDto): QiblaDto {
    return this.service.bearing(q.lat, q.lng);
  }
}
