export type VehicleType =
  | 'CAVALO_MECANICO'
  | 'TRUCK'
  | 'VAN'
  | 'ONIBUS'
  | 'UTILITARIO'
  | 'OUTRO';

export type VehicleStatus = 'ATIVO' | 'EM_MANUTENCAO' | 'INATIVO' | 'VENDIDO';

export type FuelType =
  | 'DIESEL_S10'
  | 'DIESEL_S500'
  | 'GASOLINA'
  | 'ETANOL'
  | 'FLEX'
  | 'GNV'
  | 'ELETRICO';

/**
 * Entidade de domínio — Veículo.
 * Concentra as regras de negócio do veículo, independente de Prisma/HTTP.
 */
export class VehicleEntity {
  constructor(
    public readonly id: string,
    public plate: string,
    public renavam: string,
    public chassis: string,
    public brand: string,
    public model: string,
    public manufactureYear: number,
    public modelYear: number,
    public type: VehicleType,
    public fuelType: FuelType,
    public odometerKm: number,
    public status: VehicleStatus,
    public readonly companyId: string,
    public capacityKg?: number,
  ) {}

  /**
   * Regra de negócio: odômetro nunca pode regredir.
   */
  updateOdometer(newOdometerKm: number) {
    if (newOdometerKm < this.odometerKm) {
      throw new Error('O novo valor do odômetro não pode ser menor que o atual');
    }
    this.odometerKm = newOdometerKm;
  }

  /**
   * Regra de negócio: veículo vendido não pode voltar a ficar ativo.
   */
  changeStatus(newStatus: VehicleStatus) {
    if (this.status === 'VENDIDO') {
      throw new Error('Um veículo vendido não pode ter seu status alterado');
    }
    this.status = newStatus;
  }
}
