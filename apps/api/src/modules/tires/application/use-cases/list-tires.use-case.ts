import { Inject, Injectable } from '@nestjs/common';
import { ITireRepository, TIRE_REPOSITORY, TireFilter } from '../../domain/repositories/tire.repository.interface';

@Injectable()
export class ListTiresUseCase {
  constructor(
    @Inject(TIRE_REPOSITORY) private readonly tireRepository: ITireRepository,
  ) {}

  execute(companyId: string, filter: TireFilter) {
    return this.tireRepository.list(companyId, filter);
  }
}
