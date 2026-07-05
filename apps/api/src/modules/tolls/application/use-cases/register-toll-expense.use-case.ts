import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ITollExpenseRepository, TOLL_EXPENSE_REPOSITORY } from '../../domain/repositories/toll-expense.repository.interface';
import { TollExpenseEntity } from '../../domain/entities/toll-expense.entity';
import { IVehicleRepository, VEHICLE_REPOSITORY } from '../../../fleet/domain/repositories/vehicle.repository.interface';
import { CreateTollExpenseDto } from '../dto/create-toll-expense.dto';

@Injectable()
export class RegisterTollExpenseUseCase {
  constructor(
    @Inject(TOLL_EXPENSE_REPOSITORY) private readonly tollExpenseRepository: ITollExpenseRepository,
    @Inject(VEHICLE_REPOSITORY) private readonly vehicleRepository: IVehicleRepository,
  ) {}

  async execute(dto: CreateTollExpenseDto, companyId: string) {
    const vehicle = await this.vehicleRepository.findById(dto.vehicleId, companyId);
    if (!vehicle) throw new NotFoundException('Veículo não encontrado');

    return this.tollExpenseRepository.create(
      new TollExpenseEntity(
        undefined as unknown as string,
        dto.plazaName,
        dto.amount,
        dto.paymentMethod ?? 'TAG',
        companyId,
        dto.vehicleId,
        new Date(),
        dto.highway ?? null,
        dto.tripId ?? null,
        dto.notes ?? null,
      ),
    );
  }
}
