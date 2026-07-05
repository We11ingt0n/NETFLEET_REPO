import { IsEnum, IsNumber, IsOptional, IsString, Min, MaxLength } from 'class-validator';
import { ImplementType } from '../../domain/entities/implement.entity';

const IMPLEMENT_TYPES: ImplementType[] = ['SEMIRREBOQUE', 'REBOQUE', 'BITREM', 'RODOTREM', 'OUTRO'];

export class CreateImplementDto {
  @IsString()
  @MaxLength(10)
  plate: string;

  @IsEnum(IMPLEMENT_TYPES)
  type: ImplementType;

  @IsOptional()
  @IsNumber()
  @Min(0)
  capacityKg?: number;
}
