import { Type } from 'class-transformer';
import { IsBoolean, IsDate, IsEnum, IsOptional } from 'class-validator';
import { AzkarPeriod } from '../../../generated/prisma/enums';

export class UpsertAzkarProgressDto {
  @IsEnum(AzkarPeriod)
  period!: AzkarPeriod;

  @Type(() => Date)
  @IsDate()
  date!: Date;

  @IsOptional()
  @IsBoolean()
  completed?: boolean;
}
