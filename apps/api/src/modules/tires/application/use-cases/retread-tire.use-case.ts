import { Inject, Injectable } from '@nestjs/common';
import { ITireRepository, TIRE_REPOSITORY } from '../../domain/repositories/tire.repository.interface';
import { GetTireUseCase } from './get-tire.use-case';

@Injectable()
export class RetreadTireUseCase {
  constructor(
    @Inject(TIRE_REPOSITORY) private readonly tireRepository: ITireRepository,
    private readonly getTireUseCase: GetTireUseCase,
  ) {}

  async execute(id: string, companyId: string) {
    const tire = await this.getTireUseCase.execute(id, companyId);
    tire.retread(); // regra "não recapa instalado/sucateado" vive na entidade
    return this.tireRepository.update(tire);
  }
}
