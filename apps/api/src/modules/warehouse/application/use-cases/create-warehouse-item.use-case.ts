import { Inject, Injectable, ConflictException } from '@nestjs/common';
import { IWarehouseItemRepository, WAREHOUSE_ITEM_REPOSITORY } from '../../domain/repositories/warehouse-item.repository.interface';
import { CreateWarehouseItemDto } from '../dto/create-warehouse-item.dto';

@Injectable()
export class CreateWarehouseItemUseCase {
  constructor(
    @Inject(WAREHOUSE_ITEM_REPOSITORY) private readonly itemRepository: IWarehouseItemRepository,
  ) {}

  async execute(dto: CreateWarehouseItemDto, companyId: string) {
    const existingBySku = await this.itemRepository.findBySku(dto.sku, companyId);
    if (existingBySku) {
      throw new ConflictException('Já existe um item cadastrado com este SKU');
    }

    if (dto.barcode) {
      const existingByBarcode = await this.itemRepository.findByBarcode(dto.barcode, companyId);
      if (existingByBarcode) {
        throw new ConflictException('Já existe um item cadastrado com este código de barras');
      }
    }

    return this.itemRepository.create({
      id: undefined as unknown as string,
      sku: dto.sku,
      barcode: dto.barcode ?? null,
      name: dto.name,
      description: dto.description ?? null,
      unit: dto.unit,
      category: dto.category ?? null,
      minStock: dto.minStock ?? 0,
      currentStock: 0,
      averageCost: 0,
      abcClass: 'NAO_CLASSIFICADO',
      locationId: dto.locationId ?? null,
      isActive: true,
      companyId,
    });
  }
}
