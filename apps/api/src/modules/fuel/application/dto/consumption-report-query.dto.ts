import { IsUUID } from 'class-validator';

export class ConsumptionReportQueryDto {
  @IsUUID()
  vehicleId: string;
}
