import { Inject, Injectable } from '@nestjs/common';
import { IWarehouseItemRepository, WAREHOUSE_ITEM_REPOSITORY } from '../../domain/repositories/warehouse-item.repository.interface';
import { IStockMovementRepository, STOCK_MOVEMENT_REPOSITORY } from '../../domain/repositories/stock-movement.repository.interface';
import { AbcClass } from '../../domain/entities/warehouse-item.entity';

/**
 * Calcula a Curva ABC a partir do valor total consumido (saídas) por item
 * nos últimos `windowDays` dias, seguindo a regra clássica 80/15/5:
 * itens que acumulam até 80% do valor total consumido = classe A,
 * até 95% = classe B, o restante = classe C.
 *
 * Persiste a classificação em cada WarehouseItem para consulta rápida
 * (ex: filtrar itens classe A na listagem) sem precisar recalcular sempre.
 */
@Injectable()
export class CalculateAbcCurveUseCase {
  constructor(
    @Inject(WAREHOUSE_ITEM_REPOSITORY) private readonly itemRepository: IWarehouseItemRepository,
    @Inject(STOCK_MOVEMENT_REPOSITORY) private readonly movementRepository: IStockMovementRepository,
  ) {}

  async execute(companyId: string, windowDays = 90) {
    const sinceDate = new Date();
    sinceDate.setDate(sinceDate.getDate() - windowDays);

    const consumption = await this.movementRepository.sumExitValueByItem(companyId, sinceDate);
    const totalValue = consumption.reduce((sum, c) => sum + c.totalValue, 0);

    const sorted = [...consumption].sort((a, b) => b.totalValue - a.totalValue);

    let accumulated = 0;
    const classified: Array<{ itemId: string; totalValue: number; abcClass: AbcClass }> = [];

    for (const entry of sorted) {
      accumulated += entry.totalValue;
      const accumulatedPercentage = totalValue > 0 ? accumulated / totalValue : 0;

      let abcClass: AbcClass;
      if (accumulatedPercentage <= 0.8) {
        abcClass = 'A';
      } else if (accumulatedPercentage <= 0.95) {
        abcClass = 'B';
      } else {
        abcClass = 'C';
      }

      classified.push({ itemId: entry.itemId, totalValue: entry.totalValue, abcClass });
    }

    // Persiste a classificação em cada item para consulta rápida futura
    await Promise.all(
      classified.map(async (c) => {
        const item = await this.itemRepository.findById(c.itemId, companyId);
        if (item) {
          item.abcClass = c.abcClass;
          await this.itemRepository.update(item);
        }
      }),
    );

    return { windowDays, totalValue, items: classified };
  }
}
