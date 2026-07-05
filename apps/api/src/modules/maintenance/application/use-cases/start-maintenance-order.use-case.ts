import { Inject, Injectable } from '@nestjs/common';
import { IMaintenanceOrderRepository, MAINTENANCE_ORDER_REPOSITORY } from '../../domain/repositories/maintenance-order.repository.interface';
import { GetMaintenanceOrderUseCase } from './get-maintenance-order.use-case';

@Injectable()
export class StartMaintenanceOrderUseCase {
  constructor(
    @Inject(MAINTENANCE_ORDER_REPOSITORY) private readonly orderRepository: IMaintenanceOrderRepository,
    private readonly getOrderUseCase: GetMaintenanceOrderUseCase,
  ) {}

  async execute(id: string, companyId: string) {
    const order = await this.getOrderUseCase.execute(id, companyId);
    order.start(); // regra "só inicia ABERTA" vive na entidade
    return this.orderRepository.update(order);
  }
}
