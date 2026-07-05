import { Inject, Injectable } from '@nestjs/common';
import { IMaintenanceOrderRepository, MAINTENANCE_ORDER_REPOSITORY, MaintenanceOrderFilter } from '../../domain/repositories/maintenance-order.repository.interface';

@Injectable()
export class ListMaintenanceOrdersUseCase {
  constructor(
    @Inject(MAINTENANCE_ORDER_REPOSITORY) private readonly orderRepository: IMaintenanceOrderRepository,
  ) {}

  execute(companyId: string, filter: MaintenanceOrderFilter) {
    return this.orderRepository.list(companyId, filter);
  }
}
