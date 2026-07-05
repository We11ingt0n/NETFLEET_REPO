import { PartialType, OmitType } from '@nestjs/mapped-types';
import { CreateDriverDto } from './create-driver.dto';

export class UpdateDriverDto extends PartialType(
  OmitType(CreateDriverDto, ['cpf', 'cnhNumber'] as const),
) {}
