import { FuelType } from '../../../fleet/domain/entities/vehicle.entity';

/**
 * Entidade de domínio — Registro de Abastecimento.
 * Concentra o cálculo de custo total, independente de Prisma/HTTP.
 */
export class FuelRecordEntity {
  constructor(
    public readonly id: string,
    public fuelType: FuelType,
    public liters: number,
    public pricePerLiter: number,
    public odometerKm: number,
    public isFullTank: boolean,
    public readonly companyId: string,
    public readonly vehicleId: string,
    public readonly createdAt: Date = new Date(),
    public driverId?: string | null,
    public stationId?: string | null,
    public warehouseItemId?: string | null,
    public notes?: string | null,
  ) {
    if (liters <= 0) {
      throw new Error('A quantidade de litros deve ser maior que zero');
    }
    if (pricePerLiter < 0) {
      throw new Error('O preço por litro não pode ser negativo');
    }
  }

  get totalCost(): number {
    return this.liters * this.pricePerLiter;
  }
}
