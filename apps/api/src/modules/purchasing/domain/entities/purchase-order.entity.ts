import { PurchaseOrderItemEntity } from './purchase-order-item.entity';

export type PurchaseOrderStatus =
  | 'RASCUNHO'
  | 'APROVADO'
  | 'PARCIALMENTE_RECEBIDO'
  | 'RECEBIDO'
  | 'CANCELADO';

/**
 * Entidade de domínio — Pedido de Compra.
 * Concentra o ciclo de vida (rascunho -> aprovar -> receber -> concluído/cancelado),
 * independente de Prisma/HTTP.
 */
export class PurchaseOrderEntity {
  constructor(
    public readonly id: string,
    public status: PurchaseOrderStatus,
    public readonly companyId: string,
    public readonly supplierId: string,
    public items: PurchaseOrderItemEntity[] = [],
    public notes?: string | null,
    public approvedAt?: Date | null,
  ) {}

  get totalValue(): number {
    return this.items.reduce((sum, item) => sum + item.totalCost, 0);
  }

  /**
   * Regra de negócio: só é possível aprovar um pedido que ainda está em RASCUNHO.
   */
  approve(referenceDate: Date = new Date()) {
    if (this.status !== 'RASCUNHO') {
      throw new Error('Só é possível aprovar um pedido que esteja em RASCUNHO');
    }
    if (this.items.length === 0) {
      throw new Error('Não é possível aprovar um pedido sem itens');
    }
    this.status = 'APROVADO';
    this.approvedAt = referenceDate;
  }

  /**
   * Regra de negócio: só é possível receber itens de um pedido APROVADO
   * ou já PARCIALMENTE_RECEBIDO. Ao final, recalcula o status do pedido
   * conforme o saldo pendente de cada item.
   */
  receiveItem(itemEntryId: string, quantity: number) {
    if (this.status !== 'APROVADO' && this.status !== 'PARCIALMENTE_RECEBIDO') {
      throw new Error('Só é possível receber itens de um pedido APROVADO ou PARCIALMENTE_RECEBIDO');
    }

    const orderItem = this.items.find((i) => i.id === itemEntryId);
    if (!orderItem) {
      throw new Error('Item não encontrado neste pedido de compra');
    }

    orderItem.receive(quantity); // regra "não recebe mais que o pendente" vive no item

    const allReceived = this.items.every((i) => i.isFullyReceived);
    this.status = allReceived ? 'RECEBIDO' : 'PARCIALMENTE_RECEBIDO';
  }

  /**
   * Regra de negócio: só é possível cancelar um pedido que ainda não começou
   * a ser recebido (evita cancelar algo que já gerou entrada de estoque).
   */
  cancel() {
    if (this.status === 'PARCIALMENTE_RECEBIDO' || this.status === 'RECEBIDO') {
      throw new Error('Não é possível cancelar um pedido que já teve itens recebidos');
    }
    if (this.status === 'CANCELADO') {
      throw new Error('Este pedido já está cancelado');
    }
    this.status = 'CANCELADO';
  }
}
