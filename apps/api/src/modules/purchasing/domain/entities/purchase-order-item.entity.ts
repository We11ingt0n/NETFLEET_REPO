/**
 * Entidade de domínio — Item de Pedido de Compra.
 * Concentra a regra de recebimento (nunca recebe mais que o pedido).
 */
export class PurchaseOrderItemEntity {
  constructor(
    public readonly id: string,
    public readonly itemId: string,
    public readonly orderId: string,
    public quantityOrdered: number,
    public unitCost: number,
    public quantityReceived: number = 0,
  ) {}

  get pendingQuantity(): number {
    return this.quantityOrdered - this.quantityReceived;
  }

  get isFullyReceived(): boolean {
    return this.quantityReceived >= this.quantityOrdered;
  }

  get totalCost(): number {
    return this.quantityOrdered * this.unitCost;
  }

  /**
   * Regra de negócio: não é possível receber mais do que o pendente.
   */
  receive(quantity: number) {
    if (quantity <= 0) {
      throw new Error('A quantidade recebida deve ser maior que zero');
    }
    if (quantity > this.pendingQuantity) {
      throw new Error('A quantidade recebida excede o saldo pendente deste item');
    }
    this.quantityReceived += quantity;
  }
}
