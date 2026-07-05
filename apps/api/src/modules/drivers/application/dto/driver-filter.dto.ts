import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { DriverStatus } from '../../domain/entities/driver.entity';

export class DriverFilterDto {
  @IsOptional()
  @IsEnum(['DISPONIVEL', 'EM_VIAGEM', 'FOLGA', 'FERIAS', 'SUSPENSO', 'INATIVO'])
  status?: DriverStatus;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  cnhExpiringInDays?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageSize?: number = 20;
}
