import { IsEnum, IsInt, IsNumber, IsOptional, IsString, Min, MaxLength } from 'class-validator';
import { VehicleType, FuelType } from '../../domain/entities/vehicle.entity';

const VEHICLE_TYPES: VehicleType[] = [
  'CAVALO_MECANICO',
  'TRUCK',
  'VAN',
  'ONIBUS',
  'UTILITARIO',
  'OUTRO',
];
const FUEL_TYPES: FuelType[] = [
  'DIESEL_S10',
  'DIESEL_S500',
  'GASOLINA',
  'ETANOL',
  'FLEX',
  'GNV',
  'ELETRICO',
];

export class CreateVehicleDto {
  @IsString()
  @MaxLength(10)
  plate: string;

  @IsString()
  renavam: string;

  @IsString()
  chassis: string;

  @IsString()
  brand: string;

  @IsString()
  model: string;

  @IsInt()
  manufactureYear: number;

  @IsInt()
  modelYear: number;

  @IsEnum(VEHICLE_TYPES)
  type: VehicleType;

  @IsEnum(FUEL_TYPES)
  fuelType: FuelType;

  @IsOptional()
  @IsNumber()
  @Min(0)
  capacityKg?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  odometerKm?: number;
}
