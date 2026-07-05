import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ISupplierRepository, SUPPLIER_REPOSITORY } from '../../domain/repositories/supplier.repository.interface';
import { SupplierEntity } from '../../domain/entities/supplier.entity';

@Injectable()
export class GetSupplierUseCase {
  constructor(
    @Inject(SUPPLIER_REPOSITORY) private readonly supplierRepository: ISupplierRepository,
  ) {}

  async execute(id: string, companyId: string): Promise<SupplierEntity> {
    const supplier = await this.supplierRepository.findById(id, companyId);
    if (!supplier) {
      throw new NotFoundException('Fornecedor não encontrado');
    }
    return supplier;
  }
}
