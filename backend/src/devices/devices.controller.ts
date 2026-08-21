import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { FirebaseAuthGuard } from '../auth/firebase-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { Device, User } from '../../generated/prisma/client';
import { DevicesService } from './devices.service';
import { RegisterDeviceDto } from './dto/register-device.dto';

@Controller('devices')
@UseGuards(FirebaseAuthGuard)
export class DevicesController {
  constructor(private readonly service: DevicesService) {}

  @Post()
  register(
    @CurrentUser() user: User,
    @Body() dto: RegisterDeviceDto,
  ): Promise<Device> {
    return this.service.register(user.id, dto);
  }

  @Get()
  list(@CurrentUser() user: User): Promise<Device[]> {
    return this.service.list(user.id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  unregister(
    @CurrentUser() user: User,
    @Param('id') id: string,
  ): Promise<void> {
    return this.service.unregister(user.id, id);
  }
}
