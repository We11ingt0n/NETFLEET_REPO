/**
 * Tipos espelhando os DTOs de resposta da API — mantidos manualmente por ora.
 * Quando o projeto crescer, considerar gerar estes tipos automaticamente
 * a partir do schema Prisma/OpenAPI do backend para evitar divergência.
 */
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export type VehicleStatus = 'ATIVO' | 'EM_MANUTENCAO' | 'INATIVO' | 'VENDIDO';

export interface FleetOverview {
  total: number;
  byStatus: Record<VehicleStatus, number>;
  availabilityPercentage: number;
}

export interface OperationalAlertsSummary {
  driversWithExpiringCnhCount: number;
  itemsBelowMinimumCount: number;
  openMaintenanceOrdersCount: number;
  dueMaintenancePlansCount: number;
}

export interface OperationalAlerts {
  summary: OperationalAlertsSummary;
  driversWithExpiringCnh: Array<{ id: string; name: string; cnhExpiration: string }>;
  itemsBelowMinimum: Array<{ id: string; name: string; currentStock: number; minStock: number }>;
  openMaintenanceOrders: Array<{ id: string; problemDescription: string; vehicleId: string }>;
  dueMaintenancePlans: Array<{ id: string; description: string; vehicleId: string }>;
}

export interface DashboardResponse {
  fleetOverview: FleetOverview;
  alerts: OperationalAlerts;
}

// ------------------------------------------------------
// FROTA
// ------------------------------------------------------
export type VehicleType = 'CAVALO_MECANICO' | 'TRUCK' | 'VAN' | 'ONIBUS' | 'UTILITARIO' | 'OUTRO';

export type FuelType =
  | 'DIESEL_S10'
  | 'DIESEL_S500'
  | 'GASOLINA'
  | 'ETANOL'
  | 'FLEX'
  | 'GNV'
  | 'ELETRICO';

export interface Vehicle {
  id: string;
  plate: string;
  renavam: string;
  chassis: string;
  brand: string;
  model: string;
  manufactureYear: number;
  modelYear: number;
  type: VehicleType;
  fuelType: FuelType;
  capacityKg: number | null;
  odometerKm: number;
  status: VehicleStatus;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
}

export const VEHICLE_STATUS_LABELS: Record<VehicleStatus, string> = {
  ATIVO: 'Ativo',
  EM_MANUTENCAO: 'Em manutenção',
  INATIVO: 'Inativo',
  VENDIDO: 'Vendido',
};

export const VEHICLE_TYPE_LABELS: Record<VehicleType, string> = {
  CAVALO_MECANICO: 'Cavalo mecânico',
  TRUCK: 'Truck',
  VAN: 'Van',
  ONIBUS: 'Ônibus',
  UTILITARIO: 'Utilitário',
  OUTRO: 'Outro',
};

export const FUEL_TYPE_LABELS: Record<FuelType, string> = {
  DIESEL_S10: 'Diesel S10',
  DIESEL_S500: 'Diesel S500',
  GASOLINA: 'Gasolina',
  ETANOL: 'Etanol',
  FLEX: 'Flex',
  GNV: 'GNV',
  ELETRICO: 'Elétrico',
};

// ------------------------------------------------------
// MOTORISTAS
// ------------------------------------------------------
export type DriverStatus = 'DISPONIVEL' | 'EM_VIAGEM' | 'FOLGA' | 'FERIAS' | 'SUSPENSO' | 'INATIVO';

export type CnhCategory = 'A' | 'B' | 'C' | 'D' | 'E' | 'AB' | 'AC' | 'AD' | 'AE';

export interface Driver {
  id: string;
  name: string;
  cpf: string;
  phone: string;
  birthDate: string;
  admissionDate: string;
  cnhNumber: string;
  cnhCategory: CnhCategory;
  cnhExpiration: string;
  status: DriverStatus;
  userId: string | null;
  currentVehicleId: string | null;
}

export const DRIVER_STATUS_LABELS: Record<DriverStatus, string> = {
  DISPONIVEL: 'Disponível',
  EM_VIAGEM: 'Em viagem',
  FOLGA: 'Folga',
  FERIAS: 'Férias',
  SUSPENSO: 'Suspenso',
  INATIVO: 'Inativo',
};

export const CNH_CATEGORY_LABELS: Record<CnhCategory, string> = {
  A: 'A',
  B: 'B',
  C: 'C',
  D: 'D',
  E: 'E',
  AB: 'AB',
  AC: 'AC',
  AD: 'AD',
  AE: 'AE',
};

// ------------------------------------------------------
// VIAGENS
// ------------------------------------------------------
export type TripStatus = 'PLANEJADA' | 'EM_ANDAMENTO' | 'CONCLUIDA' | 'CANCELADA';

export interface Trip {
  id: string;
  originAddress: string;
  destinationAddress: string;
  cargoDescription: string | null;
  cargoWeightKg: number | null;
  scheduledStart: string;
  scheduledEnd: string | null;
  actualStart: string | null;
  actualEnd: string | null;
  startOdometerKm: number | null;
  endOdometerKm: number | null;
  distanceKm: number | null;
  notes: string | null;
  status: TripStatus;
  vehicleId: string;
  driverId: string;
  implementId: string | null;
}

export const TRIP_STATUS_LABELS: Record<TripStatus, string> = {
  PLANEJADA: 'Planejada',
  EM_ANDAMENTO: 'Em andamento',
  CONCLUIDA: 'Concluída',
  CANCELADA: 'Cancelada',
};

// ------------------------------------------------------
// OFICINA / MANUTENÇÃO
// ------------------------------------------------------
export type MaintenanceType = 'PREVENTIVA' | 'CORRETIVA';
export type MaintenanceOrderStatus = 'ABERTA' | 'EM_EXECUCAO' | 'CONCLUIDA' | 'CANCELADA';

export interface MaintenanceItem {
  id: string;
  name: string;
  quantity: number;
  unitCost: number;
}

export interface MaintenanceOrder {
  id: string;
  type: MaintenanceType;
  problemDescription: string;
  status: MaintenanceOrderStatus;
  mechanicName: string | null;
  openedAt: string;
  startedAt: string | null;
  completedAt: string | null;
  odometerKm: number | null;
  totalCost: number;
  notes: string | null;
  vehicleId: string;
  planId: string | null;
  items: MaintenanceItem[];
}

export const MAINTENANCE_TYPE_LABELS: Record<MaintenanceType, string> = {
  PREVENTIVA: 'Preventiva',
  CORRETIVA: 'Corretiva',
};

export const MAINTENANCE_ORDER_STATUS_LABELS: Record<MaintenanceOrderStatus, string> = {
  ABERTA: 'Aberta',
  EM_EXECUCAO: 'Em execução',
  CONCLUIDA: 'Concluída',
  CANCELADA: 'Cancelada',
};

// ------------------------------------------------------
// ALMOXARIFADO
// ------------------------------------------------------
export type AbcClass = 'A' | 'B' | 'C' | 'NAO_CLASSIFICADO';
export type StockMovementType = 'ENTRADA' | 'SAIDA' | 'AJUSTE';

export interface WarehouseItem {
  id: string;
  sku: string;
  barcode: string | null;
  name: string;
  description: string | null;
  unit: string;
  category: string | null;
  minStock: number;
  currentStock: number;
  averageCost: number;
  abcClass: AbcClass;
  isActive: boolean;
}

export interface StockMovement {
  id: string;
  type: StockMovementType;
  quantity: number;
  unitCost: number;
  reason: string | null;
  referenceType: string | null;
  referenceId: string | null;
  createdAt: string;
  itemId: string;
}

export const ABC_CLASS_LABELS: Record<AbcClass, string> = {
  A: 'Classe A',
  B: 'Classe B',
  C: 'Classe C',
  NAO_CLASSIFICADO: 'Não classificado',
};

export const STOCK_MOVEMENT_TYPE_LABELS: Record<StockMovementType, string> = {
  ENTRADA: 'Entrada',
  SAIDA: 'Saída',
  AJUSTE: 'Ajuste',
};

// ------------------------------------------------------
// COMPRAS
// ------------------------------------------------------
export type PurchaseOrderStatus =
  | 'RASCUNHO'
  | 'APROVADO'
  | 'PARCIALMENTE_RECEBIDO'
  | 'RECEBIDO'
  | 'CANCELADO';

export interface Supplier {
  id: string;
  name: string;
  document: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  isActive: boolean;
}

export interface PurchaseOrderItem {
  id: string;
  itemId: string;
  quantityOrdered: number;
  quantityReceived: number;
  unitCost: number;
}

export interface PurchaseOrder {
  id: string;
  status: PurchaseOrderStatus;
  supplierId: string;
  notes: string | null;
  approvedAt: string | null;
  items: PurchaseOrderItem[];
}

export const PURCHASE_ORDER_STATUS_LABELS: Record<PurchaseOrderStatus, string> = {
  RASCUNHO: 'Rascunho',
  APROVADO: 'Aprovado',
  PARCIALMENTE_RECEBIDO: 'Parcialmente recebido',
  RECEBIDO: 'Recebido',
  CANCELADO: 'Cancelado',
};

/**
 * O backend serializa apenas os campos atribuídos no construtor das entidades
 * de domínio — getters computados (como `totalCost`/`totalValue`) não aparecem
 * no JSON. Por isso o total é sempre recalculado aqui a partir dos campos brutos.
 */
export function purchaseOrderItemTotal(item: PurchaseOrderItem): number {
  return item.quantityOrdered * item.unitCost;
}

export function purchaseOrderTotal(order: PurchaseOrder): number {
  return order.items.reduce((sum, item) => sum + purchaseOrderItemTotal(item), 0);
}

// ------------------------------------------------------
// COMBUSTÍVEL
// ------------------------------------------------------
export interface FuelStation {
  id: string;
  name: string;
  document: string | null;
  address: string | null;
  isActive: boolean;
}

export interface FuelRecord {
  id: string;
  fuelType: FuelType;
  liters: number;
  pricePerLiter: number;
  odometerKm: number;
  isFullTank: boolean;
  createdAt: string;
  vehicleId: string;
  driverId: string | null;
  stationId: string | null;
  warehouseItemId: string | null;
  notes: string | null;
}

/**
 * Assim como em Compras, `totalCost` é um getter na entidade de domínio do
 * backend e não é serializado no JSON — recalculado aqui a partir de liters × pricePerLiter.
 */
export function fuelRecordTotal(record: FuelRecord): number {
  return record.liters * record.pricePerLiter;
}

export interface ConsumptionSegment {
  fromRecordId: string;
  toRecordId: string;
  distanceKm: number;
  litersConsumed: number;
  kmPerLiter: number;
  costPerKm: number;
}

export interface ConsumptionReport {
  vehicleId: string;
  segments: ConsumptionSegment[];
  averageKmPerLiter: number | null;
  averageCostPerKm: number | null;
}

// ------------------------------------------------------
// PNEUS
// ------------------------------------------------------
export type TireStatus = 'NOVO' | 'EM_USO' | 'RECAPADO' | 'SUCATEADO';

export interface Tire {
  id: string;
  serialNumber: string;
  brand: string;
  model: string;
  size: string;
  purchaseCost: number;
  purchaseDate: string;
  status: TireStatus;
  retreadCount: number;
  totalLifeKm: number;
}

export interface TireInstallation {
  id: string;
  tireId: string;
  vehicleId: string;
  position: string;
  kmAtInstall: number;
  installedAt: string;
  removedAt: string | null;
  kmAtRemoval: number | null;
}

export const TIRE_STATUS_LABELS: Record<TireStatus, string> = {
  NOVO: 'Novo',
  EM_USO: 'Em uso',
  RECAPADO: 'Recapado',
  SUCATEADO: 'Sucateado',
};

/**
 * `isActive` e `distanceRoddedKm` são getters na entidade de domínio do backend
 * e não são serializados no JSON — recalculados aqui a partir dos campos brutos,
 * seguindo o mesmo padrão já aplicado a Compras e Combustível.
 */
export function isInstallationActive(installation: TireInstallation): boolean {
  return installation.removedAt == null;
}

export function installationDistanceRodded(installation: TireInstallation): number {
  return installation.kmAtRemoval != null ? installation.kmAtRemoval - installation.kmAtInstall : 0;
}

// ------------------------------------------------------
// PEDÁGIOS
// ------------------------------------------------------
export type TollPaymentMethod = 'TAG' | 'DINHEIRO' | 'CARTAO';

export interface TollExpense {
  id: string;
  plazaName: string;
  highway: string | null;
  amount: number;
  paymentMethod: TollPaymentMethod;
  occurredAt: string;
  notes: string | null;
  vehicleId: string;
  tripId: string | null;
}

export const TOLL_PAYMENT_METHOD_LABELS: Record<TollPaymentMethod, string> = {
  TAG: 'Tag',
  DINHEIRO: 'Dinheiro',
  CARTAO: 'Cartão',
};

export interface TollCostReport {
  dateFrom: string;
  dateTo: string;
  totalAmount: number;
  byVehicle: Array<{ vehicleId: string; totalAmount: number }>;
}
