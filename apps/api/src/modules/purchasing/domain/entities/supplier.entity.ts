export class SupplierEntity {
  constructor(
    public readonly id: string,
    public name: string,
    public document: string,
    public readonly companyId: string,
    public email?: string | null,
    public phone?: string | null,
    public address?: string | null,
    public isActive: boolean = true,
  ) {}

  deactivate() {
    this.isActive = false;
  }
}
