import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { CreateSupplierUseCase } from '../application/use-cases/create-supplier.use-case';
import { ListSuppliersUseCase } from '../application/use-cases/list-suppliers.use-case';
import { GetSupplierUseCase } from '../application/use-cases/get-supplier.use-case';
import { UpdateSupplierUseCase } from '../application/use-cases/update-supplier.use-case';
import { DeactivateSupplierUseCase } from '../application/use-cases/deactivate-supplier.use-case';

import { CreateSupplierDto } from '../application/dto/create-supplier.dto';
import { UpdateSupplierDto } from '../application/dto/update-supplier.dto';

@Controller('suppliers')
@UseGuards(JwtAuthGuard, RolesGuard)
export class SuppliersController {
  constructor(
    private readonly createSupplierUseCase: CreateSupplierUseCase,
    private readonly listSuppliersUseCase: ListSuppliersUseCase,
    private readonly getSupplierUseCase: GetSupplierUseCase,
    private readonly updateSupplierUseCase: UpdateSupplierUseCase,
    private readonly deactivateSupplierUseCase: DeactivateSupplierUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  create(@Body() dto: CreateSupplierDto, @CurrentUser() user: AuthenticatedUser) {
    return this.createSupplierUseCase.execute(dto, user.companyId);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.listSuppliersUseCase.execute(user.companyId);
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  get(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.getSupplierUseCase.execute(id, user.companyId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateSupplierDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.updateSupplierUseCase.execute(id, user.companyId, dto);
  }

  @Delete(':id')
  @Roles('ADMIN', 'GESTOR')
  deactivate(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.deactivateSupplierUseCase.execute(id, user.companyId);
  }
}
