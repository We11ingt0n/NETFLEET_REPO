import { Inject, Injectable, ConflictException } from '@nestjs/common';
import { IImplementRepository, IMPLEMENT_REPOSITORY } from '../../domain/repositories/implement.repository.interface';
import { CreateImplementDto } from '../dto/create-implement.dto';

@Injectable()
export class CreateImplementUseCase {
  constructor(
    @Inject(IMPLEMENT_REPOSITORY) private readonly implementRepository: IImplementRepository,
  ) {}

  async execute(dto: CreateImplementDto, companyId: string) {
    const existing = await this.implementRepository.findByPlate(dto.plate, companyId);
    if (existing) {
      throw new ConflictException('Já existe um implemento cadastrado com esta placa');
    }

    return this.implementRepository.create({
      id: undefined as unknown as string,
      plate: dto.plate.toUpperCase(),
      type: dto.type,
      capacityKg: dto.capacityKg,
      status: 'ATIVO',
      companyId,
      vehicleId: null,
    });
  }
}
