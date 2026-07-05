export type AbcClass = 'A' | 'B' | 'C' | 'NAO_CLASSIFICADO';

/**
 * Entidade de domínio — Item de Almoxarifado.
 * Concentra as regras de estoque (nunca negativo) e custo médio ponderado,
 * independente de Prisma/HTTP.
 */
export class WarehouseItemEntity {
  constructor(
    public readonly id: string,
    public sku: string,
    public name: string,
    public unit: string,
    public currentStock: number,
    public averageCost: number,
    public readonly companyId: string,
    public barcode?: string | null,
    public description?: string | null,
    public category?: string | null,
    public minStock: number = 0,
    public abcClass: AbcClass = 'NAO_CLASSIFICADO',
    public locationId?: string | null,
    public isActive: boolean = true,
  ) {}

  get isBelowMinimum(): boolean {
    return this.currentStock < this.minStock;
  }

  /**
   * Regra de negócio: entrada de estoque recalcula o custo médio ponderado (WAC)
   * e aumenta a quantidade em estoque.
   */
  registerEntry(quantity: number, unitCost: number) {
    if (quantity <= 0) {
      throw new Error('A quantidade de entrada deve ser maior que zero');
    }
    const totalCostBefore = this.currentStock * this.averageCost;
    const totalCostEntry = quantity * unitCost;
    const newStock = this.currentStock + quantity;

    this.averageCost = newStock > 0 ? (totalCostBefore + totalCostEntry) / newStock : unitCost;
    this.currentStock = newStock;
  }

  /**
   * Regra de negócio: saída de estoque nunca pode deixar o saldo negativo.
   * O custo médio ponderado não muda numa saída (só se recalcula em entradas).
   */
  registerExit(quantity: number) {
    if (quantity <= 0) {
      throw new Error('A quantidade de saída deve ser maior que zero');
    }
    if (quantity > this.currentStock) {
      throw new Error('Estoque insuficiente para esta saída');
    }
    this.currentStock -= quantity;
  }

  /**
   * Regra de negócio: ajuste de inventário define o saldo diretamente
   * (ex: contagem física), sem afetar o custo médio.
   */
  registerAdjustment(newStock: number) {
    if (newStock < 0) {
      throw new Error('O estoque ajustado não pode ser negativo');
    }
    this.currentStock = newStock;
  }
}
