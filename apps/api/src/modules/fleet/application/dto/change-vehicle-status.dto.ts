import { IsEnum } from 'class-validator';
import { VehicleStatus } from '../../domain/entities/vehicle.entity';

export class ChangeVehicleStatusDto {
  @IsEnum(['ATIVO', 'EM_MANUTENCAO', 'INATIVO', 'VENDIDO'])
  status: VehicleStatus;
}
