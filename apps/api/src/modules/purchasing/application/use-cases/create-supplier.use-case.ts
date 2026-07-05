import { Inject, Injectable, ConflictException } from '@nestjs/common';
import { ISupplierRepository, SUPPLIER_REPOSITORY } from '../../domain/repositories/supplier.repository.interface';
import { CreateSupplierDto } from '../dto/create-supplier.dto';

@Injectable()
export class CreateSupplierUseCase {
  constructor(
    @Inject(SUPPLIER_REPOSITORY) private readonly supplierRepository: ISupplierRepository,
  ) {}

  async execute(dto: CreateSupplierDto, companyId: string) {
    const existing = await this.supplierRepository.findByDocument(dto.document, companyId);
    if (existing) {
      throw new ConflictException('Já existe um fornecedor cadastrado com este documento');
    }

    return this.supplierRepository.create({
      id: undefined as unknown as string,
      name: dto.name,
      document: dto.document,
      companyId,
      email: dto.email ?? null,
      phone: dto.phone ?? null,
      address: dto.address ?? null,
      isActive: true,
    });
  }
}
