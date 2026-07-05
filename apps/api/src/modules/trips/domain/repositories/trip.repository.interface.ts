import { TripEntity, TripStatus } from '../entities/trip.entity';

export const TRIP_REPOSITORY = Symbol('TRIP_REPOSITORY');

export interface TripFilter {
  status?: TripStatus;
  driverId?: string;
  vehicleId?: string;
  startDateFrom?: Date;
  startDateTo?: Date;
  page?: number;
  pageSize?: number;
}

export interface ITripRepository {
  findById(id: string, companyId: string): Promise<TripEntity | null>;
  create(
    trip: Omit<TripEntity, 'start' | 'finish' | 'cancel' | 'ensureEditable'>,
  ): Promise<TripEntity>;
  update(trip: TripEntity): Promise<TripEntity>;
  list(companyId: string, filter: TripFilter): Promise<{ items: TripEntity[]; total: number }>;
  softDelete(id: string, companyId: string): Promise<void>;
  /**
   * Usado pelo BI para o relatório de custo por km — soma a distância percorrida
   * em viagens CONCLUIDA no período, por veículo.
   */
  sumDistanceByVehicle(companyId: string, dateFrom: Date, dateTo: Date): Promise<Array<{ vehicleId: string; totalDistanceKm: number }>>;
}
