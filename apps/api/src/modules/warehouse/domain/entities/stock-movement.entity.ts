export type StockMovementType = 'ENTRADA' | 'SAIDA' | 'AJUSTE';

/**
 * Entidade de domínio — Movimentação de Estoque.
 * Registro imutável (não tem métodos de mutação): é o log histórico
 * gerado como efeito colateral de uma operação no WarehouseItemEntity.
 */
export class StockMovementEntity {
  constructor(
    public readonly id: string,
    public readonly type: StockMovementType,
    public readonly quantity: number,
    public readonly unitCost: number,
    public readonly itemId: string,
    public readonly companyId: string,
    public readonly reason?: string | null,
    public readonly referenceType?: string | null,
    public readonly referenceId?: string | null,
    public readonly createdById?: string | null,
    public readonly createdAt: Date = new Date(),
  ) {}
}
