import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * PrismaService encapsula o PrismaClient como um provider injetável do Nest.
 * Toda a camada de infraestrutura (repositórios) depende desta classe,
 * nunca diretamente do PrismaClient — isso mantém o domínio desacoplado do ORM.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
