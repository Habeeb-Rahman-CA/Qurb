import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AzkarProgress, User } from '../../generated/prisma/client';
import { AzkarPeriod } from '../../generated/prisma/enums';
import type { AzkarItem } from './data/azkar.data';
import { UpsertAzkarProgressDto } from './dto/progress.dto';
import { AzkarService } from './azkar.service';

@Controller('azkar')
@UseGuards(FirebaseAuthGuard)
export class AzkarController {
  constructor(private readonly service: AzkarService) {}

  @Get(':period')
  content(
    @Param('period', new ParseEnumPipe(AzkarPeriod)) period: AzkarPeriod,
  ): AzkarItem[] {
    return this.service.content(period);
  }

  @Post('progress')
  upsertProgress(
    @CurrentUser() user: User,
    @Body() dto: UpsertAzkarProgressDto,
  ): Promise<AzkarProgress> {
    return this.service.upsertProgress(user.id, dto);
  }

  @Get('progress/history')
  history(@CurrentUser() user: User): Promise<AzkarProgress[]> {
    return this.service.history(user.id);
  }
}
