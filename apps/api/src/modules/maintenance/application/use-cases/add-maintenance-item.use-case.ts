import { Inject, Injectable } from '@nestjs/common';
import { IMaintenanceOrderRepository, MAINTENANCE_ORDER_REPOSITORY } from '../../domain/repositories/maintenance-order.repository.interface';
import { MaintenanceItemEntity } from '../../domain/entities/maintenance-item.entity';
import { AddMaintenanceItemDto } from '../dto/add-maintenance-item.dto';
import { GetMaintenanceOrderUseCase } from './get-maintenance-order.use-case';

@Injectable()
export class AddMaintenanceItemUseCase {
  constructor(
    @Inject(MAINTENANCE_ORDER_REPOSITORY) private readonly orderRepository: IMaintenanceOrderRepository,
    private readonly getOrderUseCase: GetMaintenanceOrderUseCase,
  ) {}

  async execute(orderId: string, companyId: string, dto: AddMaintenanceItemDto) {
    const order = await this.getOrderUseCase.execute(orderId, companyId);

    const item = new MaintenanceItemEntity(
      undefined as unknown as string,
      dto.name,
      dto.quantity,
      dto.unitCost,
      orderId,
    );

    order.addItem(item); // regra "não adiciona item em OS finalizada" + recálculo de custo vivem na entidade

    return this.orderRepository.update(order);
  }
}
