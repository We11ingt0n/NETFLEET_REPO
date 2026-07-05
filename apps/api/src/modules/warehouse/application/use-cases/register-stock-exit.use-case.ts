import { Inject, Injectable } from '@nestjs/common';
import { IWarehouseItemRepository, WAREHOUSE_ITEM_REPOSITORY } from '../../domain/repositories/warehouse-item.repository.interface';
import { IStockMovementRepository, STOCK_MOVEMENT_REPOSITORY } from '../../domain/repositories/stock-movement.repository.interface';
import { StockMovementEntity } from '../../domain/entities/stock-movement.entity';
import { GetWarehouseItemUseCase } from './get-warehouse-item.use-case';
import { StockExitDto } from '../dto/stock-exit.dto';
import { PrismaService } from '../../../../shared/database/prisma.service';

/**
 * Registrar saída de estoque (ex: peça consumida numa OS de manutenção).
 * O campo referenceType/referenceId permite linkar a saída a outra entidade
 * (ex: "MaintenanceOrder") sem que este módulo dependa do módulo de Manutenção.
 */
@Injectable()
export class RegisterStockExitUseCase {
  constructor(
    @Inject(WAREHOUSE_ITEM_REPOSITORY) private readonly itemRepository: IWarehouseItemRepository,
    @Inject(STOCK_MOVEMENT_REPOSITORY) private readonly movementRepository: IStockMovementRepository,
    private readonly getItemUseCase: GetWarehouseItemUseCase,
    private readonly prisma: PrismaService,
  ) {}

  async execute(dto: StockExitDto, companyId: string, currentUserId: string) {
    const item = await this.getItemUseCase.execute(dto.itemId, companyId);

    item.registerExit(dto.quantity); // regra "nunca fica negativo" vive na entidade
    const updatedItem = await this.itemRepository.update(item);

    const movement = await this.movementRepository.create(
      new StockMovementEntity(
        undefined as unknown as string,
        'SAIDA',
        dto.quantity,
        item.averageCost,
        dto.itemId,
        companyId,
        dto.reason ?? null,
        dto.referenceType ?? null,
        dto.referenceId ?? null,
        currentUserId,
      ),
    );

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'STOCK_EXIT_REGISTERED',
        entity: 'WarehouseItem',
        entityId: dto.itemId,
        metadata: { quantity: dto.quantity, referenceType: dto.referenceType, referenceId: dto.referenceId },
      },
    });

    return { item: updatedItem, movement };
  }
}
