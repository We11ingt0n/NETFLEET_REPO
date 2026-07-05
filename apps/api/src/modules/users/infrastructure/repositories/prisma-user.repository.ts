import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../shared/database/prisma.service';
import { IUserRepository } from '../../domain/repositories/user.repository.interface';
import { UserEntity } from '../../domain/entities/user.entity';

@Injectable()
export class PrismaUserRepository implements IUserRepository {
  constructor(private readonly prisma: PrismaService) {}

  private toEntity(user: any): UserEntity {
    return new UserEntity(
      user.id,
      user.name,
      user.email,
      user.companyId,
      user.isActive,
      user.roles?.map((ur: any) => ur.role.name) ?? [],
    );
  }

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findFirst({
      where: { id, deletedAt: null },
      include: { roles: { include: { role: true } } },
    });
    return user ? this.toEntity(user) : null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const user = await this.prisma.user.findFirst({
      where: { email, deletedAt: null },
      include: { roles: { include: { role: true } } },
    });
    return user ? this.toEntity(user) : null;
  }

  async create(data: {
    name: string;
    email: string;
    passwordHash: string;
    companyId: string;
  }): Promise<UserEntity> {
    const user = await this.prisma.user.create({ data });
    return this.toEntity(user);
  }

  async listByCompany(companyId: string): Promise<UserEntity[]> {
    const users = await this.prisma.user.findMany({
      where: { companyId, deletedAt: null },
      include: { roles: { include: { role: true } } },
    });
    return users.map((u: any) => this.toEntity(u));
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), isActive: false },
    });
  }
}
