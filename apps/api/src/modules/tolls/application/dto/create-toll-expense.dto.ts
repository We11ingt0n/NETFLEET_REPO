import { IsEnum, IsNumber, IsOptional, IsString, IsUUID, Min } from 'class-validator';
import { TollPaymentMethod } from '../../domain/entities/toll-expense.entity';

const PAYMENT_METHODS: TollPaymentMethod[] = ['TAG', 'DINHEIRO', 'CARTAO'];

export class CreateTollExpenseDto {
  @IsUUID()
  vehicleId: string;

  @IsOptional()
  @IsUUID()
  tripId?: string;

  @IsString()
  plazaName: string;

  @IsOptional()
  @IsString()
  highway?: string;

  @IsNumber()
  @Min(0.01)
  amount: number;

  @IsOptional()
  @IsEnum(PAYMENT_METHODS)
  paymentMethod?: TollPaymentMethod;

  @IsOptional()
  @IsString()
  notes?: string;
}
