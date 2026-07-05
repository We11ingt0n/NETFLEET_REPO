import { IsDateString, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class CreateTripDto {
  @IsUUID()
  vehicleId: string;

  @IsUUID()
  driverId: string;

  @IsOptional()
  @IsUUID()
  implementId?: string;

  @IsString()
  originAddress: string;

  @IsString()
  destinationAddress: string;

  @IsOptional()
  @IsString()
  cargoDescription?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  cargoWeightKg?: number;

  @IsDateString()
  scheduledStart: string;

  @IsOptional()
  @IsDateString()
  scheduledEnd?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
