export class MaintenanceItemEntity {
  constructor(
    public readonly id: string,
    public name: string,
    public quantity: number,
    public unitCost: number,
    public readonly orderId: string,
  ) {}

  get totalCost(): number {
    return this.quantity * this.unitCost;
  }
}
