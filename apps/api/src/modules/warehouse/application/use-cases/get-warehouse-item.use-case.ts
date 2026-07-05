import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IWarehouseItemRepository, WAREHOUSE_ITEM_REPOSITORY } from '../../domain/repositories/warehouse-item.repository.interface';
import { WarehouseItemEntity } from '../../domain/entities/warehouse-item.entity';

@Injectable()
export class GetWarehouseItemUseCase {
  constructor(
    @Inject(WAREHOUSE_ITEM_REPOSITORY) private readonly itemRepository: IWarehouseItemRepository,
  ) {}

  async execute(id: string, companyId: string): Promise<WarehouseItemEntity> {
    const item = await this.itemRepository.findById(id, companyId);
    if (!item) {
      throw new NotFoundException('Item de almoxarifado não encontrado');
    }
    return item;
  }
}
