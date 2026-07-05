import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { IImplementRepository, IMPLEMENT_REPOSITORY } from '../../domain/repositories/implement.repository.interface';

@Injectable()
export class DecoupleImplementUseCase {
  constructor(
    @Inject(IMPLEMENT_REPOSITORY) private readonly implementRepository: IImplementRepository,
  ) {}

  async execute(implementId: string, companyId: string) {
    const implement_ = await this.implementRepository.findById(implementId, companyId);
    if (!implement_) throw new NotFoundException('Implemento não encontrado');

    implement_.decouple();
    return this.implementRepository.update(implement_);
  }
}
