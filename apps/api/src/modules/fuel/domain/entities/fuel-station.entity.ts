export class FuelStationEntity {
  constructor(
    public readonly id: string,
    public name: string,
    public readonly companyId: string,
    public document?: string | null,
    public address?: string | null,
    public isActive: boolean = true,
  ) {}
}
