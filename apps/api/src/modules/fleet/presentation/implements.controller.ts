import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';

import { CreateImplementUseCase } from '../application/use-cases/create-implement.use-case';
import { ListImplementsUseCase } from '../application/use-cases/list-implements.use-case';
import { CoupleImplementUseCase } from '../application/use-cases/couple-implement.use-case';
import { DecoupleImplementUseCase } from '../application/use-cases/decouple-implement.use-case';

import { CreateImplementDto } from '../application/dto/create-implement.dto';
import { CoupleImplementDto } from '../application/dto/couple-implement.dto';

@Controller('implements')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ImplementsController {
  constructor(
    private readonly createImplementUseCase: CreateImplementUseCase,
    private readonly listImplementsUseCase: ListImplementsUseCase,
    private readonly coupleImplementUseCase: CoupleImplementUseCase,
    private readonly decoupleImplementUseCase: DecoupleImplementUseCase,
  ) {}

  @Post()
  @Roles('ADMIN', 'GESTOR')
  create(@Body() dto: CreateImplementDto, @CurrentUser() user: AuthenticatedUser) {
    return this.createImplementUseCase.execute(dto, user.companyId);
  }

  @Get()
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.listImplementsUseCase.execute(user.companyId);
  }

  @Patch(':id/couple')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  couple(
    @Param('id') id: string,
    @Body() dto: CoupleImplementDto,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.coupleImplementUseCase.execute(id, dto.vehicleId, user.companyId);
  }

  @Patch(':id/decouple')
  @Roles('ADMIN', 'GESTOR', 'OFICINA')
  decouple(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.decoupleImplementUseCase.execute(id, user.companyId);
  }
}
