import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class CreateTasbeehSessionDto {
  @IsString()
  @MaxLength(120)
  dhikr!: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  target?: number;
}
