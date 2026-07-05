import { IsDateString, IsNumber, IsString, Min } from 'class-validator';

export class CreateTireDto {
  @IsString()
  serialNumber: string;

  @IsString()
  brand: string;

  @IsString()
  model: string;

  @IsString()
  size: string;

  @IsNumber()
  @Min(0)
  purchaseCost: number;

  @IsDateString()
  purchaseDate: string;
}
