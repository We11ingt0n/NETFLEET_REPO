import { Inject, Injectable } from '@nestjs/common';
import { ISupplierRepository, SUPPLIER_REPOSITORY } from '../../domain/repositories/supplier.repository.interface';

@Injectable()
export class ListSuppliersUseCase {
  constructor(
    @Inject(SUPPLIER_REPOSITORY) private readonly supplierRepository: ISupplierRepository,
  ) {}

  execute(companyId: string) {
    return this.supplierRepository.list(companyId);
  }
}
