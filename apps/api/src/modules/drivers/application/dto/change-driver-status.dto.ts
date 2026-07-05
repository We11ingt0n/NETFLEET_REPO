import { IsEnum } from 'class-validator';
import { DriverStatus } from '../../domain/entities/driver.entity';

export class ChangeDriverStatusDto {
  @IsEnum(['DISPONIVEL', 'EM_VIAGEM', 'FOLGA', 'FERIAS', 'SUSPENSO', 'INATIVO'])
  status: DriverStatus;
}
