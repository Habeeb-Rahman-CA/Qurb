import { IsBoolean, IsInt, IsOptional, Min } from 'class-validator';

export class UpdateTasbeehSessionDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  count?: number;

  @IsOptional()
  @IsBoolean()
  completed?: boolean;
}
