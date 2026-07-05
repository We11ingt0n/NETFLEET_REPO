import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { CreateMaintenanceOrderUseCase } from '../application/use-cases/create-maintenance-order.use-case';
import { ListMaintenanceOrdersUseCase } from '../application/use-cases/list-maintenance-orders.use-case';
import { GetMaintenanceOrderUseCase } from '../application/use-cases/get-maintenance-order.use-case';
import { StartMaintenanceOrderUseCase } from '../application/use-cases/start-maintenance-order.use-case';
import { AddMaintenanceItemUseCase } from '../application/use-cases/add-maintenance-item.use-case';
import { CompleteMaintenanceOrderUseCase } from '../application/use-cases/complete-maintenance-order.use-case';
import { CancelMaintenanceOrderUseCase } from '../application/use-cases/cancel-maintenance-order.use-case';

import { CreateMaintenanceOrderDto } from '../application/dto/create-maintenance-order.dto';
import { MaintenanceOrderFilterDto } from '../application/dto/maintenance-order-filter.dto';
import { AddMaintenanceItemDto } from '../application/dto/add-maintenance-item.dto';

/**
 * Controller HTTP do módulo de Oficina/Manutenção.
 * Operação de campo (abrir, iniciar, adicionar item, concluir) liberada para OFICINA.
 */
@Controller('maintenance-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class MaintenanceOrdersController {
  constructor(
    private readonly createOrderUseCase: CreateMaintenanceOrderUseCase,
    private readonly listOrdersUseCase: ListMaintenanceOrdersUseCase,
    private readonly getOrderUseCase: GetMaintenanceOrderUseCase,
    private readonly startOrderUseCase: StartMaintenanceOrderUseCase,
    private readonly addItemUseCase: AddMaintenanceItemUseCase,
    private readonly completeOrderUseCase: CompleteMaintenanceOrderUseCase,
    private readonly cancelOrderUseCase: CancelMaintenanceOrderUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  create(@Body() dto: CreateMaintenanceOrderDto, @CurrentUser() user: AuthenticatedUser) {
    return this.createOrderUseCase.execute(dto, user.companyId, user.id);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  list(@Query() filter: MaintenanceOrderFilterDto, @CurrentUser() user: AuthenticatedUser) {
    return this.listOrdersUseCase.execute(user.companyId, filter);
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  get(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.getOrderUseCase.execute(id, user.companyId);
  }

  @Patch(':id/start')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  start(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.startOrderUseCase.execute(id, user.companyId);
  }

  @Post(':id/items')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  addItem(
    @Param('id') id: string,
    @Body() dto: AddMaintenanceItemDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.addItemUseCase.execute(id, user.companyId, dto);
  }

  @Patch(':id/complete')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  complete(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.completeOrderUseCase.execute(id, user.companyId, user.id);
  }

  @Patch(':id/cancel')
  @Roles('ADMIN', 'GESTOR')
  cancel(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.cancelOrderUseCase.execute(id, user.companyId);
  }
}
