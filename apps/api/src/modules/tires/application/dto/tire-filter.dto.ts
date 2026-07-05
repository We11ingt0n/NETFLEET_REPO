import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { TireStatus } from '../../domain/entities/tire.entity';

export class TireFilterDto {
  @IsOptional()
  @IsEnum(['NOVO', 'EM_USO', 'RECAPADO', 'SUCATEADO'])
  status?: TireStatus;

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  pageSize?: number = 20;
}
