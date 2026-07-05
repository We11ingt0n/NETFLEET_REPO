/**
 * Entidade de domínio — representa a regra de negócio de Usuário,
 * independente de como ele é persistido (Prisma) ou exposto (HTTP).
 */
export class UserEntity {
  constructor(
    public readonly id: string,
    public name: string,
    public email: string,
    public readonly companyId: string,
    public isActive: boolean,
    public readonly roles: string[] = [],
  ) {}

  deactivate() {
    this.isActive = false;
  }
}
