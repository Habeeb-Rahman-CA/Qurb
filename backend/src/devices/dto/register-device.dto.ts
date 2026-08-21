import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';
import { DevicePlatform } from '../../../generated/prisma/enums';

export class RegisterDeviceDto {
  @IsString()
  @MaxLength(4096)
  fcmToken!: string;

  @IsEnum(DevicePlatform)
  platform!: DevicePlatform;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  model?: string;
}
