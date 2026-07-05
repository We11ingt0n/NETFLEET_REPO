import {
  Body,
  Controller,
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

import { CreateTripUseCase } from '../application/use-cases/create-trip.use-case';
import { ListTripsUseCase } from '../application/use-cases/list-trips.use-case';
import { GetTripUseCase } from '../application/use-cases/get-trip.use-case';
import { UpdateTripUseCase } from '../application/use-cases/update-trip.use-case';
import { StartTripUseCase } from '../application/use-cases/start-trip.use-case';
import { FinishTripUseCase } from '../application/use-cases/finish-trip.use-case';
import { CancelTripUseCase } from '../application/use-cases/cancel-trip.use-case';

import { CreateTripDto } from '../application/dto/create-trip.dto';
import { UpdateTripDto } from '../application/dto/update-trip.dto';
import { TripFilterDto } from '../application/dto/trip-filter.dto';
import { StartTripDto } from '../application/dto/start-trip.dto';
import { FinishTripDto } from '../application/dto/finish-trip.dto';

/**
 * Controller HTTP do módulo de Viagens.
 * Criação/edição/cancelamento restritos a ADMIN/GESTOR.
 * Iniciar/finalizar também liberado para MOTORISTA e OFICINA (operação de campo).
 */
@Controller('trips')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TripsController {
  constructor(
    private readonly createTripUseCase: CreateTripUseCase,
    private readonly listTripsUseCase: ListTripsUseCase,
    private readonly getTripUseCase: GetTripUseCase,
    private readonly updateTripUseCase: UpdateTripUseCase,
    private readonly startTripUseCase: StartTripUseCase,
    private readonly finishTripUseCase: FinishTripUseCase,
    private readonly cancelTripUseCase: CancelTripUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR')
  create(@Body() dto: CreateTripDto, @CurrentUser() user: AuthenticatedUser) {
    return this.createTripUseCase.execute(dto, user.companyId, user.id);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR', 'OFICINA', 'MOTORISTA')
  list(@Query() filter: TripFilterDto, @CurrentUser() user: AuthenticatedUser) {
    return this.listTripsUseCase.execute(user.companyId, {
      ...filter,
      startDateFrom: filter.startDateFrom ? new Date(filter.startDateFrom) : undefined,
      startDateTo: filter.startDateTo ? new Date(filter.startDateTo) : undefined,
    });
  }

  @Get(':id')
  @Roles('ADMIN', 'GESTOR', 'OFICINA', 'MOTORISTA')
  get(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.getTripUseCase.execute(id, user.companyId);
  }

  @Patch(':id')
  @Roles('ADMIN', 'GESTOR')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTripDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.updateTripUseCase.execute(id, user.companyId, dto, user.id);
  }

  @Patch(':id/start')
  @Roles('ADMIN', 'GESTOR', 'MOTORISTA')
  start(
    @Param('id') id: string,
    @Body() dto: StartTripDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.startTripUseCase.execute(id, user.companyId, dto.startOdometerKm, user.id);
  }

  @Patch(':id/finish')
  @Roles('ADMIN', 'GESTOR', 'MOTORISTA')
  finish(
    @Param('id') id: string,
    @Body() dto: FinishTripDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.finishTripUseCase.execute(id, user.companyId, dto.endOdometerKm, user.id);
  }

  @Patch(':id/cancel')
  @Roles('ADMIN', 'GESTOR')
  cancel(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.cancelTripUseCase.execute(id, user.companyId, user.id);
  }
}
