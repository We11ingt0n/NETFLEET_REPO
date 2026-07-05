import { IsOptional, IsString, IsUUID, IsNumber, Min } from 'class-validator';

export class StockExitDto {
  @IsUUID()
  itemId: string;

  @IsNumber()
  @Min(0.001)
  quantity: number;

  @IsOptional()
  @IsString()
  reason?: string;

  @IsOptional()
  @IsString()
  referenceType?: string;

  @IsOptional()
  @IsUUID()
  referenceId?: string;
}
