import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { CreateWarehouseItemUseCase } from '../application/use-cases/create-warehouse-item.use-case';
import { ListWarehouseItemsUseCase } from '../application/use-cases/list-warehouse-items.use-case';
import { GetWarehouseItemUseCase } from '../application/use-cases/get-warehouse-item.use-case';
import { UpdateWarehouseItemUseCase } from '../application/use-cases/update-warehouse-item.use-case';
import { DeactivateWarehouseItemUseCase } from '../application/use-cases/deactivate-warehouse-item.use-case';

import { CreateWarehouseItemDto } from '../application/dto/create-warehouse-item.dto';
import { UpdateWarehouseItemDto } from '../application/dto/update-warehouse-item.dto';
import { WarehouseItemFilterDto } from '../application/dto/warehouse-item-filter.dto';

/**
 * Controller HTTP do módulo de Almoxarifado — Catálogo de Itens.
 * Leitura liberada para OFICINA (consultar disponibilidade de peça antes de abrir OS).
 * Escrita restrita a ADMIN/GESTOR/ALMOXARIFADO.
 */
@Controller('warehouse-items')
@UseGuards(JwtAuthGuard, RolesGuard)
export class WarehouseItemsController {
  constructor(
    private readonly createItemUseCase: CreateWarehouseItemUseCase,
    private readonly listItemsUseCase: ListWarehouseItemsUseCase,
    private readonly getItemUseCase: GetWarehouseItemUseCase,
    private readonly updateItemUseCase: UpdateWarehouseItemUseCase,
    private readonly deactivateItemUseCase: DeactivateWarehouseItemUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  create(@Body() dto: CreateWarehouseItemDto, @CurrentUser() user: AuthenticatedUser) {
    return this.createItemUseCase.execute(dto, user.companyId);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO', 'OFICINA')
  list(@Query() filter: WarehouseItemFilterDto, @CurrentUser() user: AuthenticatedUser) {
    return this.listItemsUseCase.execute(user.companyId, filter);
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO', 'OFICINA')
  get(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.getItemUseCase.execute(id, user.companyId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateWarehouseItemDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.updateItemUseCase.execute(id, user.companyId, dto);
  }

  @Delete(':id')
  @Roles('ADMIN', 'GESTOR')
  deactivate(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.deactivateItemUseCase.execute(id, user.companyId);
  }
}
