import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { CurrentUser, AuthenticatedUser } from '../../../shared/decorators/current-user.decorator';
import { PrismaService } from '../../../shared/database/prisma.service';

@Controller('companies')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CompaniesController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('me')
  @Roles('ADMIN', 'GESTOR')
  async myCompany(@CurrentUser() user: AuthenticatedUser) {
    return this.prisma.company.findUnique({ where: { id: user.companyId } });
  }
}
