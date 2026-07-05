import { Inject, Injectable } from '@nestjs/common';
import { IMaintenanceOrderRepository, MAINTENANCE_ORDER_REPOSITORY } from '../../domain/repositories/maintenance-order.repository.interface';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../../fleet/domain/repositories/vehicle.repository.interface';
import { GetMaintenanceOrderUseCase } from './get-maintenance-order.use-case';

@Injectable()
export class CancelMaintenanceOrderUseCase {
  constructor(
    @Inject(MAINTENANCE_ORDER_REPOSITORY) private readonly orderRepository: IMaintenanceOrderRepository,
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
    private readonly getOrderUseCase: GetMaintenanceOrderUseCase,
  ) {}

  async execute(id: string, companyId: string) {
    const order = await this.getOrderUseCase.execute(id, companyId);
    order.cancel(); // regra "não cancela concluída/cancelada" vive na entidade

    const vehicle = await this.vehicleRepository.findById(order.vehicleId, companyId);
    if (vehicle) {
      vehicle.changeStatus('ATIVO'); // libera o veículo de volta para operação
      await this.vehicleRepository.update(vehicle);
    }

    return this.orderRepository.update(order);
  }
}
