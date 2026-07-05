import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { VehicleStatus, VehicleType } from '../../domain/entities/vehicle.entity';

export class VehicleFilterDto {
  @IsOptional()
  @IsEnum(['ATIVO', 'EM_MANUTENCAO', 'INATIVO', 'VENDIDO'])
  status?: VehicleStatus;

  @IsOptional()
  @IsEnum(['CAVALO_MECANICO', 'TRUCK', 'VAN', 'ONIBUS', 'UTILITARIO', 'OUTRO'])
  type?: VehicleType;

  @IsOptional()
  @IsString()
  search?: string;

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
