import { IsDateString, IsOptional, IsUUID } from 'class-validator';

export class CostPerKmQueryDto {
  @IsDateString()
  dateFrom: string;

  @IsDateString()
  dateTo: string;

  @IsOptional()
  @IsUUID()
  vehicleId?: string;
}
