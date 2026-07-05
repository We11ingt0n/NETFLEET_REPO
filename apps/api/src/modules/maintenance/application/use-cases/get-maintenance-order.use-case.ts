import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IMaintenanceOrderRepository, MAINTENANCE_ORDER_REPOSITORY } from '../../domain/repositories/maintenance-order.repository.interface';
import { MaintenanceOrderEntity } from '../../domain/entities/maintenance-order.entity';

@Injectable()
export class GetMaintenanceOrderUseCase {
  constructor(
    @Inject(MAINTENANCE_ORDER_REPOSITORY) private readonly orderRepository: IMaintenanceOrderRepository,
  ) {}

  async execute(id: string, companyId: string): Promise<MaintenanceOrderEntity> {
    const order = await this.orderRepository.findById(id, companyId);
    if (!order) {
      throw new NotFoundException('Ordem de serviço não encontrada');
    }
    return order;
  }
}
