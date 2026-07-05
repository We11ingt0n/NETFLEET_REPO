import { IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';

export class StockAdjustmentDto {
  @IsUUID()
  itemId: string;

  @IsNumber()
  @Min(0)
  newStock: number;

  @IsOptional()
  @IsString()
  reason?: string;
}
