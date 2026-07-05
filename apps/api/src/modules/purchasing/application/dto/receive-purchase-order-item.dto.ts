import { IsNumber, IsUUID, Min } from 'class-validator';

export class ReceivePurchaseOrderItemDto {
  @IsUUID()
  orderItemId: string;

  @IsNumber()
  @Min(0.001)
  quantity: number;
}
