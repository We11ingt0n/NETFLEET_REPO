export type TollPaymentMethod = 'TAG' | 'DINHEIRO' | 'CARTAO';

/**
 * Entidade de domínio — Despesa de Pedágio.
 * Simples por natureza: é um registro de gasto vinculado a um veículo
 * (e opcionalmente a uma viagem), sem ciclo de vida próprio.
 */
export class TollExpenseEntity {
  constructor(
    public readonly id: string,
    public plazaName: string,
    public amount: number,
    public paymentMethod: TollPaymentMethod,
    public readonly companyId: string,
    public readonly vehicleId: string,
    public readonly occurredAt: Date = new Date(),
    public highway?: string | null,
    public tripId?: string | null,
    public notes?: string | null,
  ) {
    if (amount <= 0) {
      throw new Error('O valor do pedágio deve ser maior que zero');
    }
  }
}
