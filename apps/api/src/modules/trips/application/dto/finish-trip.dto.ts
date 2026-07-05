import { IsNumber, Min } from 'class-validator';

export class FinishTripDto {
  @IsNumber()
  @Min(0)
  endOdometerKm: number;
}
