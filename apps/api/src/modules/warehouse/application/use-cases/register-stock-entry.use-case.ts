import { Inject, Injectable } from '@nestjs/common';
import { IWarehouseItemRepository, WAREHOUSE_ITEM_REPOSITORY } from '../../domain/repositories/warehouse-item.repository.interface';
import { IStockMovementRepository, STOCK_MOVEMENT_REPOSITORY } from '../../domain/repositories/stock-movement.repository.interface';
import { StockMovementEntity } from '../../domain/entities/stock-movement.entity';
import { GetWarehouseItemUseCase } from './get-warehouse-item.use-case';
import { StockEntryDto } from '../dto/stock-entry.dto';
import { PrismaService } from '../../../../shared/database/prisma.service';

/**
 * Registrar entrada de estoque orquestra Item + Movimento:
 * - WarehouseItem: aumenta o saldo e recalcula o custo médio ponderado
 *   (regra vive em WarehouseItemEntity.registerEntry)
 * - StockMovement: gera o registro histórico imutável da operação
 */
@Injectable()
export class RegisterStockEntryUseCase {
  constructor(
    @Inject(WAREHOUSE_ITEM_REPOSITORY) private readonly itemRepository: IWarehouseItemRepository,
    @Inject(STOCK_MOVEMENT_REPOSITORY) private readonly movementRepository: IStockMovementRepository,
    private readonly getItemUseCase: GetWarehouseItemUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(dto: StockEntryDto, companyId: string, currentUserId: string) {
    const item = await this.getItemUseCase.execute(dto.itemId, companyId);

    item.registerEntry(dto.quantity, dto.unitCost);
    const updatedItem = await this.itemRepository.update(item);

    const movement = await this.movementRepository.create(
      new StockMovementEntity(
        undefined as unknown as string,
        'ENTRADA',
        dto.quantity,
        dto.unitCost,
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
        action: 'STOCK_ENTRY_REGISTERED',
        entity: 'WarehouseItem',
        entityId: dto.itemId,
        metadata: { quantity: dto.quantity, unitCost: dto.unitCost },
      },
    });

    return { item: updatedItem, movement };
  }
}
