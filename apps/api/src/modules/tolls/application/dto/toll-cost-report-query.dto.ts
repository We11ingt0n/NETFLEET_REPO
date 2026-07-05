import { IsDateString } from 'class-validator';

export class TollCostReportQueryDto {
  @IsDateString()
  dateFrom: string;

  @IsDateString()
  dateTo: string;
}
