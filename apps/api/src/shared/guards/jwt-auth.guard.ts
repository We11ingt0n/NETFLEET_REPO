import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

/**
 * Guard global de autenticação — valida o access token JWT via passport-jwt.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
