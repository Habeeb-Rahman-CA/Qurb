import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { MosquesQueryDto } from './dto/mosques-query.dto';
import type { MosqueResult } from './mosques.service';
import { MosquesService } from './mosques.service';

@Controller('mosques')
@UseGuards(FirebaseAuthGuard)
export class MosquesController {
  constructor(private readonly service: MosquesService) {}

  @Get()
  nearby(@Query() q: MosquesQueryDto): Promise<MosqueResult[]> {
    return this.service.nearby(q.lat, q.lng, q.radius);
  }
}
