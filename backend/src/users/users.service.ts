import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { User } from '../../generated/prisma/client';
import { Prisma } from '../../generated/prisma/client';
import { UpdateUserDto } from './dto/update-user.dto';

export interface ProvisionInput {
  firebaseUid: string;
  email: string | null;
  displayName: string | null;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async provisionFromFirebase(input: ProvisionInput): Promise<User> {
    return this.prisma.user.upsert({
      where: { firebaseUid: input.firebaseUid },
      create: {
        firebaseUid: input.firebaseUid,
        email: input.email ?? undefined,
        displayName: input.displayName ?? undefined,
      },
      update: {
        email: input.email ?? undefined,
        displayName: input.displayName ?? undefined,
      },
    });
  }

  update(userId: string, dto: UpdateUserDto): Promise<User> {
    const { prayerPrefs, ...rest } = dto;
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        ...rest,
        ...(prayerPrefs !== undefined && {
          prayerPrefs: prayerPrefs as Prisma.InputJsonValue,
        }),
      },
    });
  }
}
