import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ITireRepository, TIRE_REPOSITORY } from '../../domain/repositories/tire.repository.interface';
import { TireEntity } from '../../domain/entities/tire.entity';

@Injectable()
export class GetTireUseCase {
  constructor(
    @Inject(TIRE_REPOSITORY) private readonly tireRepository: ITireRepository,
  ) {}

  async execute(id: string, companyId: string): Promise<TireEntity> {
    const tire = await this.tireRepository.findById(id, companyId);
    if (!tire) {
      throw new NotFoundException('Pneu não encontrado');
    }
    return tire;
  }
}
