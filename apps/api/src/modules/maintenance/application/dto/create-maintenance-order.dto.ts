import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { MaintenanceType } from '../../domain/entities/maintenance-order.entity';

const MAINTENANCE_TYPES: MaintenanceType[] = ['PREVENTIVA', 'CORRETIVA'];

export class CreateMaintenanceOrderDto {
  @IsUUID()
  vehicleId: string;

  @IsEnum(MAINTENANCE_TYPES)
  type: MaintenanceType;

  @IsString()
  problemDescription: string;

  @IsOptional()
  @IsUUID()
  planId?: string;

  @IsOptional()
  @IsString()
  mechanicName?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
