import { Inject, Injectable } from '@nestjs/common';
import { IStockMovementRepository, STOCK_MOVEMENT_REPOSITORY, StockMovementFilter } from '../../domain/repositories/stock-movement.repository.interface';

@Injectable()
export class ListStockMovementsUseCase {
  constructor(
    @Inject(STOCK_MOVEMENT_REPOSITORY) private readonly movementRepository: IStockMovementRepository,
  ) {}

  execute(companyId: string, filter: StockMovementFilter) {
    return this.movementRepository.list(companyId, filter);
  }
}
