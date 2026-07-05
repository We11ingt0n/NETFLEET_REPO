import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { CreatePurchaseOrderUseCase } from '../application/use-cases/create-purchase-order.use-case';
import { ListPurchaseOrdersUseCase } from '../application/use-cases/list-purchase-orders.use-case';
import { GetPurchaseOrderUseCase } from '../application/use-cases/get-purchase-order.use-case';
import { ApprovePurchaseOrderUseCase } from '../application/use-cases/approve-purchase-order.use-case';
import { ReceivePurchaseOrderItemUseCase } from '../application/use-cases/receive-purchase-order-item.use-case';
import { CancelPurchaseOrderUseCase } from '../application/use-cases/cancel-purchase-order.use-case';

import { CreatePurchaseOrderDto } from '../application/dto/create-purchase-order.dto';
import { PurchaseOrderFilterDto } from '../application/dto/purchase-order-filter.dto';
import { ReceivePurchaseOrderItemDto } from '../application/dto/receive-purchase-order-item.dto';

/**
 * Controller HTTP do módulo de Compras.
 * Criação/edição/recebimento liberados a ADMIN/GESTOR/ALMOXARIFADO.
 * Aprovação restrita a ADMIN/GESTOR (alçada de aprovação de compra).
 */
@Controller('purchase-orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class PurchaseOrdersController {
  constructor(
    private readonly createOrderUseCase: CreatePurchaseOrderUseCase,
    private readonly listOrdersUseCase: ListPurchaseOrdersUseCase,
    private readonly getOrderUseCase: GetPurchaseOrderUseCase,
    private readonly approveOrderUseCase: ApprovePurchaseOrderUseCase,
    private readonly receiveItemUseCase: ReceivePurchaseOrderItemUseCase,
    private readonly cancelOrderUseCase: CancelPurchaseOrderUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  create(@Body() dto: CreatePurchaseOrderDto, @CurrentUser() user: AuthenticatedUser) {
    return this.createOrderUseCase.execute(dto, user.companyId);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  list(@Query() filter: PurchaseOrderFilterDto, @CurrentUser() user: AuthenticatedUser) {
    return this.listOrdersUseCase.execute(user.companyId, filter);
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  get(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.getOrderUseCase.execute(id, user.companyId);
  }

  @Patch(':id/approve')
  @Roles('ADMIN', 'GESTOR')
  approve(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.approveOrderUseCase.execute(id, user.companyId, user.id);
  }

  @Patch(':id/receive-item')
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  receiveItem(
    @Param('id') id: string,
    @Body() dto: ReceivePurchaseOrderItemDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.receiveItemUseCase.execute(id, user.companyId, dto, user.id);
  }

  @Patch(':id/cancel')
  @Roles('ADMIN', 'GESTOR')
  cancel(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.cancelOrderUseCase.execute(id, user.companyId);
  }
}
