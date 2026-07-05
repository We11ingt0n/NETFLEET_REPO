import { Inject, Injectable } from '@nestjs/common';
import { IImplementRepository, IMPLEMENT_REPOSITORY } from '../../domain/repositories/implement.repository.interface';

@Injectable()
export class ListImplementsUseCase {
  constructor(
    @Inject(IMPLEMENT_REPOSITORY) private readonly implementRepository: IImplementRepository,
  ) {}

  execute(companyId: string) {
    return this.implementRepository.list(companyId);
  }
}
