import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';

/**
 * Decorator usado em controllers/handlers para restringir acesso por role.
 * Uso: @Roles('ADMIN', 'GESTOR')
 */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
