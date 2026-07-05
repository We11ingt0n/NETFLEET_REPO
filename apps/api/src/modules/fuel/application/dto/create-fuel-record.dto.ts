import { IsBoolean, IsEnum, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { FuelType } from '../../../fleet/domain/entities/vehicle.entity';

const FUEL_TYPES: FuelType[] = [
  'DIESEL_S10',
  'DIESEL_S500',
  'GASOLINA',
  'ETANOL',
  'FLEX',
  'GNV',
  'ELETRICO',
];

export class CreateFuelRecordDto {
  @IsUUID()
  vehicleId: string;

  @IsOptional()
  @IsUUID()
  driverId?: string;

  @IsOptional()
  @IsUUID()
  stationId?: string;

  @IsOptional()
  @IsUUID()
  warehouseItemId?: string;

  @IsEnum(FUEL_TYPES)
  fuelType: FuelType;

  @IsNumber()
  @Min(0.01)
  liters: number;

  @IsNumber()
  @Min(0)
  pricePerLiter: number;

  @IsNumber()
  @Min(0)
  odometerKm: number;

  @IsOptional()
  @IsBoolean()
  isFullTank?: boolean;

  @IsOptional()
  @IsString()
  notes?: string;
}
