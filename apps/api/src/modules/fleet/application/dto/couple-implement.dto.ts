import { IsUUID } from 'class-validator';

export class CoupleImplementDto {
  @IsUUID()
  vehicleId: string;
}
