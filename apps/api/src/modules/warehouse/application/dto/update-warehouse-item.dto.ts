import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateWarehouseItemDto } from './create-warehouse-item.dto';

export class UpdateWarehouseItemDto extends PartialType(
  OmitType(CreateWarehouseItemDto, ['sku'] as const),
) {}
