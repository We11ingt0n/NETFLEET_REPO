import { Inject, Injectable, ConflictException } from '@nestjs/common';
import { IDriverRepository, DRIVER_REPOSITORY } from '../../domain/repositories/driver.repository.interface';
import { CreateDriverDto } from '../dto/create-driver.dto';
import { PrismaService } from '../../../../shared/database/prisma.service';

@Injectable()
export class CreateDriverUseCase {
  constructor(
    @Inject(DRIVER_REPOSITORY) private readonly driverRepository: IDriverRepository,
    private readonly prisma: PrismaService,
  ) {}

  async execute(dto: CreateDriverDto, companyId: string, currentUserId: string) {
    const [existingByCpf, existingByCnh] = await Promise.all([
      this.driverRepository.findByCpf(dto.cpf, companyId),
      this.driverRepository.findByCnhNumber(dto.cnhNumber, companyId),
    ]);

    if (existingByCpf) {
      throw new ConflictException('Já existe um motorista cadastrado com este CPF');
    }
    if (existingByCnh) {
      throw new ConflictException('Já existe um motorista cadastrado com este número de CNH');
    }

    const driver = await this.driverRepository.create({
      id: undefined as unknown as string,
      name: dto.name,
      cpf: dto.cpf,
      phone: dto.phone,
      birthDate: new Date(dto.birthDate),
      admissionDate: new Date(dto.admissionDate),
      cnhNumber: dto.cnhNumber,
      cnhCategory: dto.cnhCategory,
      cnhExpiration: new Date(dto.cnhExpiration),
      status: 'DISPONIVEL',
      companyId,
      userId: dto.userId ?? null,
      currentVehicleId: null,
    });

    await this.prisma.auditLog.create({
      data: {
        userId: currentUserId,
        action: 'DRIVER_CREATED',
        entity: 'Driver',
        entityId: driver.id,
        metadata: { name: driver.name },
      },
    });

    return driver;
  }
}
