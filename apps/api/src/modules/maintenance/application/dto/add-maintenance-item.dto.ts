import { IsNumber, IsString, Min } from 'class-validator';

export class AddMaintenanceItemDto {
  @IsString()
  name: string;

  @IsNumber()
  @Min(0.01)
  quantity: number;

  @IsNumber()
  @Min(0)
  unitCost: number;
}
