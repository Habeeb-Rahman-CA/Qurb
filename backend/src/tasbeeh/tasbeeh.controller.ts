import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { TasbeehSession, User } from '../../generated/prisma/client';
import { CreateTasbeehSessionDto } from './dto/create-session.dto';
import { UpdateTasbeehSessionDto } from './dto/update-session.dto';
import { TasbeehService } from './tasbeeh.service';

@Controller('tasbeeh')
@UseGuards(FirebaseAuthGuard)
export class TasbeehController {
  constructor(private readonly service: TasbeehService) {}

  @Post()
  create(
    @CurrentUser() user: User,
    @Body() dto: CreateTasbeehSessionDto,
  ): Promise<TasbeehSession> {
    return this.service.create(user.id, dto);
  }

  @Get()
  list(@CurrentUser() user: User): Promise<TasbeehSession[]> {
    return this.service.list(user.id);
  }

  @Patch(':id')
  update(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body() dto: UpdateTasbeehSessionDto,
  ): Promise<TasbeehSession> {
    return this.service.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @CurrentUser() user: User,
    @Param('id') id: string,
  ): Promise<void> {
    return this.service.remove(user.id, id);
  }
}
