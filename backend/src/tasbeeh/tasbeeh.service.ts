import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { TasbeehSession } from '../../generated/prisma/client';
import { CreateTasbeehSessionDto } from './dto/create-session.dto';
import { UpdateTasbeehSessionDto } from './dto/update-session.dto';

@Injectable()
export class TasbeehService {
  constructor(private readonly prisma: PrismaService) {}

  create(
    userId: string,
    dto: CreateTasbeehSessionDto,
  ): Promise<TasbeehSession> {
    return this.prisma.tasbeehSession.create({
      data: {
        userId,
        dhikr: dto.dhikr,
        target: dto.target ?? 33,
      },
    });
  }

  list(userId: string): Promise<TasbeehSession[]> {
    return this.prisma.tasbeehSession.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateTasbeehSessionDto,
  ): Promise<TasbeehSession> {
    const existing = await this.prisma.tasbeehSession.findFirst({
      where: { id, userId },
    });
    if (!existing) throw new NotFoundException('Session not found');

    return this.prisma.tasbeehSession.update({
      where: { id },
      data: {
        count: dto.count,
        completedAt:
          dto.completed === true
            ? existing.completedAt ?? new Date()
            : dto.completed === false
              ? null
              : undefined,
      },
    });
  }

  async remove(userId: string, id: string): Promise<void> {
    const result = await this.prisma.tasbeehSession.deleteMany({
      where: { id, userId },
    });
    if (result.count === 0) throw new NotFoundException('Session not found');
  }
}
