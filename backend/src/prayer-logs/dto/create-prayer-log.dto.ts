import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsDate,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { Prayer } from '../../../generated/prisma/enums';

export class CreatePrayerLogDto {
  @IsEnum(Prayer)
  prayer!: Prayer;

  @Type(() => Date)
  @IsDate()
  prayedAt!: Date;

  @IsOptional()
  @IsBoolean()
  onTime?: boolean;
}
