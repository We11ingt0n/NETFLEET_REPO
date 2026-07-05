import { Inject, Injectable } from '@nestjs/common';
import { IWarehouseItemRepository, WAREHOUSE_ITEM_REPOSITORY, WarehouseItemFilter } from '../../domain/repositories/warehouse-item.repository.interface';

@Injectable()
export class ListWarehouseItemsUseCase {
  constructor(
    @Inject(WAREHOUSE_ITEM_REPOSITORY) private readonly itemRepository: IWarehouseItemRepository,
  ) {}

  execute(companyId: string, filter: WarehouseItemFilter) {
    return this.itemRepository.list(companyId, filter);
  }
}
