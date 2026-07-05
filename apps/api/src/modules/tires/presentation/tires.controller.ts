import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { CreateTireUseCase } from '../application/use-cases/create-tire.use-case';
import { ListTiresUseCase } from '../application/use-cases/list-tires.use-case';
import { GetTireUseCase } from '../application/use-cases/get-tire.use-case';
import { InstallTireUseCase } from '../application/use-cases/install-tire.use-case';
import { RemoveTireUseCase } from '../application/use-cases/remove-tire.use-case';
import { RetreadTireUseCase } from '../application/use-cases/retread-tire.use-case';
import { ScrapTireUseCase } from '../application/use-cases/scrap-tire.use-case';
import { ListTireHistoryUseCase } from '../application/use-cases/list-tire-history.use-case';

import { CreateTireDto } from '../application/dto/create-tire.dto';
import { TireFilterDto } from '../application/dto/tire-filter.dto';
import { InstallTireDto } from '../application/dto/install-tire.dto';
import { RemoveTireDto } from '../application/dto/remove-tire.dto';

/**
 * Controller HTTP do módulo de Pneus.
 * Operação de campo (instalar, remover, recapar, sucatear) liberada para OFICINA.
 */
@Controller('tires')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TiresController {
  constructor(
    private readonly createTireUseCase: CreateTireUseCase,
    private readonly listTiresUseCase: ListTiresUseCase,
    private readonly getTireUseCase: GetTireUseCase,
    private readonly installTireUseCase: InstallTireUseCase,
    private readonly removeTireUseCase: RemoveTireUseCase,
    private readonly retreadTireUseCase: RetreadTireUseCase,
    private readonly scrapTireUseCase: ScrapTireUseCase,
    private readonly listTireHistoryUseCase: ListTireHistoryUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  create(@Body() dto: CreateTireDto, @CurrentUser() user: AuthenticatedUser) {
    return this.createTireUseCase.execute(dto, user.companyId);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  list(@Query() filter: TireFilterDto, @CurrentUser() user: AuthenticatedUser) {
    return this.listTiresUseCase.execute(user.companyId, filter);
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  get(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.getTireUseCase.execute(id, user.companyId);
  }

  @Get(':id/history')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  history(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.listTireHistoryUseCase.byTire(id, user.companyId);
  }

  @Patch(':id/install')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  install(
    @Param('id') id: string,
    @Body() dto: InstallTireDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.installTireUseCase.execute(id, user.companyId, dto);
  }

  @Patch(':id/remove')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  remove(
    @Param('id') id: string,
    @Body() dto: RemoveTireDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.removeTireUseCase.execute(id, user.companyId, dto);
  }

  @Patch(':id/retread')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  retread(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.retreadTireUseCase.execute(id, user.companyId);
  }

  @Patch(':id/scrap')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  scrap(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.scrapTireUseCase.execute(id, user.companyId);
  }
}
