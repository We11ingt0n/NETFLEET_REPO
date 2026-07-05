import { Inject, Injectable } from '@nestjs/common';
import { ISupplierRepository, SUPPLIER_REPOSITORY } from '../../domain/repositories/supplier.repository.interface';
import { GetSupplierUseCase } from './get-supplier.use-case';

@Injectable()
export class DeactivateSupplierUseCase {
  constructor(
    @Inject(SUPPLIER_REPOSITORY) private readonly supplierRepository: ISupplierRepository,
    private readonly getSupplierUseCase: GetSupplierUseCase,
  ) {}

  async execute(id: string, companyId: string) {
    const supplier = await this.getSupplierUseCase.execute(id, companyId);
    supplier.deactivate();
    return this.supplierRepository.update(supplier);
  }
}
