import { IsDateString, IsEnum, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { CnhCategory } from '../../domain/entities/driver.entity';

const CNH_CATEGORIES: CnhCategory[] = ['A', 'B', 'C', 'D', 'E', 'AB', 'AC', 'AD', 'AE'];

export class CreateDriverDto {
  @IsString()
  name: string;

  @IsString()
  @MaxLength(14)
  cpf: string;

  @IsString()
  phone: string;

  @IsDateString()
  birthDate: string;

  @IsDateString()
  admissionDate: string;

  @IsString()
  cnhNumber: string;

  @IsEnum(CNH_CATEGORIES)
  cnhCategory: CnhCategory;

  @IsDateString()
  cnhExpiration: string;

  @IsOptional()
  @IsUUID()
  userId?: string;
}
