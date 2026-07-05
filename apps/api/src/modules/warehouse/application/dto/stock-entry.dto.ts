import { IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class StockEntryDto {
  @IsUUID()
  itemId: string;

  @IsNumber()
  @Min(0.001)
  quantity: number;

  @IsNumber()
  @Min(0)
  unitCost: number;

  @IsOptional()
  @IsString()
  reason?: string;
}
