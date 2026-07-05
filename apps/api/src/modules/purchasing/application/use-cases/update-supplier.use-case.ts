import { Inject, Injectable } from '@nestjs/common';
import { ISupplierRepository, SUPPLIER_REPOSITORY } from '../../domain/repositories/supplier.repository.interface';
import { UpdateSupplierDto } from '../dto/update-supplier.dto';
import { GetSupplierUseCase } from './get-supplier.use-case';

@Injectable()
export class UpdateSupplierUseCase {
  constructor(
    @Inject(SUPPLIER_REPOSITORY) private readonly supplierRepository: ISupplierRepository,
    private readonly getSupplierUseCase: GetSupplierUseCase,
  ) {}

  async execute(id: string, companyId: string, dto: UpdateSupplierDto) {
    const supplier = await this.getSupplierUseCase.execute(id, companyId);
    Object.assign(supplier, dto);
    return this.supplierRepository.update(supplier);
  }
}
