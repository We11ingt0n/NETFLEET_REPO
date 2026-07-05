import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { AbcClass } from '../../domain/entities/warehouse-item.entity';

export class WarehouseItemFilterDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  belowMinimum?: boolean;

  @IsOptional()
  @IsEnum(['A', 'B', 'C', 'NAO_CLASSIFICADO'])
  abcClass?: AbcClass;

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
