import { Inject, Injectable, ConflictException } from '@nestjs/common';
import { ITireRepository, TIRE_REPOSITORY } from '../../domain/repositories/tire.repository.interface';
import { CreateTireDto } from '../dto/create-tire.dto';

@Injectable()
export class CreateTireUseCase {
  constructor(
    @Inject(TIRE_REPOSITORY) private readonly tireRepository: ITireRepository,
  ) {}

  async execute(dto: CreateTireDto, companyId: string) {
    const existing = await this.tireRepository.findBySerialNumber(dto.serialNumber, companyId);
    if (existing) {
      throw new ConflictException('Já existe um pneu cadastrado com este número de série (fogo)');
    }

    return this.tireRepository.create({
      id: undefined as unknown as string,
      serialNumber: dto.serialNumber,
      brand: dto.brand,
      model: dto.model,
      size: dto.size,
      purchaseCost: dto.purchaseCost,
      purchaseDate: new Date(dto.purchaseDate),
      status: 'NOVO',
      companyId,
      retreadCount: 0,
      totalLifeKm: 0,
    });
  }
}
