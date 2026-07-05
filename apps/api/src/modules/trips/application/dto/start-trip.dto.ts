import { IsNumber, Min } from 'class-validator';

export class StartTripDto {
  @IsNumber()
  @Min(0)
  startOdometerKm: number;
}
