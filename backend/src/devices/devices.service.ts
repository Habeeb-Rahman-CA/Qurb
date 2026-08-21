import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Device } from '../../generated/prisma/client';
import { RegisterDeviceDto } from './dto/register-device.dto';

@Injectable()
export class DevicesService {
  constructor(private readonly prisma: PrismaService) {}

  register(userId: string, dto: RegisterDeviceDto): Promise<Device> {
    return this.prisma.device.upsert({
      where: { fcmToken: dto.fcmToken },
      create: {
        userId,
        fcmToken: dto.fcmToken,
        platform: dto.platform,
        model: dto.model,
      },
      update: {
        userId,
        platform: dto.platform,
        model: dto.model,
        lastSeenAt: new Date(),
      },
    });
  }

  list(userId: string): Promise<Device[]> {
    return this.prisma.device.findMany({
      where: { userId },
      orderBy: { lastSeenAt: 'desc' },
    });
  }

  async unregister(userId: string, id: string): Promise<void> {
    const result = await this.prisma.device.deleteMany({
      where: { id, userId },
    });
    if (result.count === 0) {
      throw new NotFoundException('Device not found');
    }
  }
}
