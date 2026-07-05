import { VehicleStatus } from './vehicle.entity';

export type ImplementType =
  | 'SEMIRREBOQUE'
  | 'REBOQUE'
  | 'BITREM'
  | 'RODOTREM'
  | 'OUTRO';

/**
 * Entidade de domínio — Implemento (carreta/semirreboque).
 * Pode estar acoplado (vehicleId) ou não a um veículo trator.
 */
export class ImplementEntity {
  constructor(
    public readonly id: string,
    public plate: string,
    public type: ImplementType,
    public status: VehicleStatus,
    public readonly companyId: string,
    public capacityKg?: number,
    public vehicleId?: string | null,
  ) {}

  couple(vehicleId: string) {
    if (this.vehicleId) {
      throw new Error('Este implemento já está acoplado a outro veículo');
    }
    this.vehicleId = vehicleId;
  }

  decouple() {
    this.vehicleId = null;
  }
}
