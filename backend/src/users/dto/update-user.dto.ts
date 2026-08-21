import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsLatitude,
  IsLongitude,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { CalculationMethod, Prayer } from '../../../generated/prisma/enums';

export class PrayerPrefDto {
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  sound?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  vibrationPattern?: string;

  @IsOptional()
  @IsInt()
  @Min(-60)
  @Max(60)
  offsetMinutes?: number;
}

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MaxLength(80)
  displayName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(64)
  timezone?: string;

  @IsOptional()
  @IsLatitude()
  latitude?: number;

  @IsOptional()
  @IsLongitude()
  longitude?: number;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  city?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  country?: string;

  @IsOptional()
  @IsEnum(CalculationMethod)
  calcMethod?: CalculationMethod;

  @IsOptional()
  @IsBoolean()
  silentModeEnabled?: boolean;

  @IsOptional()
  @IsInt()
  @Min(-30)
  @Max(30)
  silentModeStartOffset?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(60)
  silentModeEndOffset?: number;

  @IsOptional()
  @IsObject()
  @ValidateNested()
  @Type(() => Object)
  prayerPrefs?: Partial<Record<Prayer, PrayerPrefDto>>;
}
