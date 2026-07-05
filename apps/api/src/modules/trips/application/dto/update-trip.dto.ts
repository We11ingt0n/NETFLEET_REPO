import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateTripDto } from './create-trip.dto';

/**
 * Edição só é permitida enquanto a viagem está PLANEJADA (regra garantida
 * pela entidade em ensureEditable()), por isso reaproveita quase todo o DTO de criação.
 */
export class UpdateTripDto extends PartialType(
  OmitType(CreateTripDto, ['vehicleId', 'driverId'] as const),
) {}
