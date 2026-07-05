import { Inject, Injectable } from '@nestjs/common';
import { IWarehouseItemRepository, WAREHOUSE_ITEM_REPOSITORY } from '../../domain/repositories/warehouse-item.repository.interface';

@Injectable()
export class DeactivateWarehouseItemUseCase {
  constructor(
    @Inject(WAREHOUSE_ITEM_REPOSITORY) private readonly itemRepository: IWarehouseItemRepository,
  ) {}

  execute(id: string, companyId: string) {
    return this.itemRepository.softDelete(id, companyId);
  }
}
