import { IsEnum, IsInt, IsOptional, IsUUID, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { MaintenanceOrderStatus } from '../../domain/entities/maintenance-order.entity';

export class MaintenanceOrderFilterDto {
  @IsOptional()
  @IsEnum(['ABERTA', 'EM_EXECUCAO', 'CONCLUIDA', 'CANCELADA'])
  status?: MaintenanceOrderStatus;

  @IsOptional()
  @IsUUID()
  vehicleId?: string;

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
