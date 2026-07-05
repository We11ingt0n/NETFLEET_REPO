import { Inject, Injectable } from '@nestjs/common';
import { IWarehouseItemRepository, WAREHOUSE_ITEM_REPOSITORY } from '../../domain/repositories/warehouse-item.repository.interface';
import { UpdateWarehouseItemDto } from '../dto/update-warehouse-item.dto';
import { GetWarehouseItemUseCase } from './get-warehouse-item.use-case';

@Injectable()
export class UpdateWarehouseItemUseCase {
  constructor(
    @Inject(WAREHOUSE_ITEM_REPOSITORY) private readonly itemRepository: IWarehouseItemRepository,
    private readonly getItemUseCase: GetWarehouseItemUseCase,
  ) {}

  async execute(id: string, companyId: string, dto: UpdateWarehouseItemDto) {
    const item = await this.getItemUseCase.execute(id, companyId);
    Object.assign(item, dto);
    return this.itemRepository.update(item);
  }
}
