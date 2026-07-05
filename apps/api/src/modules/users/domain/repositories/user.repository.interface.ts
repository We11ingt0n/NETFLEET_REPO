import { UserEntity } from '../entities/user.entity';

export const USER_REPOSITORY = Symbol('USER_REPOSITORY');

/**
 * Porta do domínio para persistência de usuários.
 * Use cases dependem desta interface, nunca da implementação Prisma diretamente.
 */
export interface IUserRepository {
  findById(id: string): Promise<UserEntity | null>;
  findByEmail(email: string): Promise<UserEntity | null>;
  create(data: {
    name: string;
    email: string;
    passwordHash: string;
    companyId: string;
  }): Promise<UserEntity>;
  listByCompany(companyId: string): Promise<UserEntity[]>;
  softDelete(id: string): Promise<void>;
}
