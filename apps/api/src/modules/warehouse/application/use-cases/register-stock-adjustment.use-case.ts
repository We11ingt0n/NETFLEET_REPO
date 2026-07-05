import { Inject, Injectable } from '@nestjs/common';
import { IWarehouseItemRepository, WAREHOUSE_ITEM_REPOSITORY } from '../../domain/repositories/warehouse-item.repository.interface';
import { IStockMovementRepository, STOCK_MOVEMENT_REPOSITORY } from '../../domain/repositories/stock-movement.repository.interface';
import { StockMovementEntity } from '../../domain/entities/stock-movement.entity';
import { GetWarehouseItemUseCase } from './get-warehouse-item.use-case';
import { StockAdjustmentDto } from '../dto/stock-adjustment.dto';
import { PrismaService } from '../../../../shared/database/prisma.service';

/**
 * Registrar ajuste de inventário (ex: divergência encontrada em contagem física).
 */
@Injectable()
export class RegisterStockAdjustmentUseCase {
  constructor(
    @Inject(WAREHOUSE_ITEM_REPOSITORY) private readonly itemRepository: IWarehouseItemRepository,
    @Inject(STOCK_MOVEMENT_REPOSITORY) private readonly movementRepository: IStockMovementRepository,
    private readonly getItemUseCase: GetWarehouseItemUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(dto: StockAdjustmentDto, companyId: string, currentUserId: string) {
    const item = await this.getItemUseCase.execute(dto.itemId, companyId);
    const previousStock = item.currentStock;

    item.registerAdjustment(dto.newStock); // regra "não fica negativo" vive na entidade
    const updatedItem = await this.itemRepository.update(item);

    const delta = dto.newStock - previousStock;
    const movement = await this.movementRepository.create(
      new StockMovementEntity(
        undefined as unknown as string,
        'AJUSTE',
        delta,
        item.averageCost,
        dto.itemId,
        companyId,
        dto.reason ?? null,
        null,
        null,
        currentUserId,
      ),
    );

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'STOCK_ADJUSTMENT_REGISTERED',
        entity: 'WarehouseItem',
        entityId: dto.itemId,
        metadata: { previousStock, newStock: dto.newStock },
      },
    });

    return { item: updatedItem, movement };
  }
}
