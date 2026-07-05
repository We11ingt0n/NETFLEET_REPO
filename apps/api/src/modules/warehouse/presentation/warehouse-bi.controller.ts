import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { IsOptional, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';
import { CalculateAbcCurveUseCase } from '../application/use-cases/calculate-abc-curve.use-case';

class AbcCurveQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  windowDays?: number;
}

/**
 * Endpoints de BI do Almoxarifado. Começa com a Curva ABC;
 * outros indicadores (giro de estoque, ruptura, etc.) entram aqui no futuro.
 */
@Controller('warehouse/bi')
@UseGuards(JwtAuthGuard, RolesGuard)
export class WarehouseBiController {
  constructor(private readonly calculateAbcCurveUseCase: CalculateAbcCurveUseCase) {}

  @Get('abc-curve')
  @Roles('ADMIN', 'GESTOR', 'ALMOXARIFADO')
  abcCurve(@Query() query: AbcCurveQueryDto, @CurrentUser() user: AuthenticatedUser) {
    return this.calculateAbcCurveUseCase.execute(user.companyId, query.windowDays);
  }
}
