import { IsInt, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class CreateMaintenancePlanDto {
  @IsUUID()
  vehicleId: string;

  @IsString()
  description: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  intervalKm?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  intervalDays?: number;
}
