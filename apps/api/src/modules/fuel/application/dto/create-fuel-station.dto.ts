import { IsOptional, IsString } from 'class-validator';

export class CreateFuelStationDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  document?: string;

  @IsOptional()
  @IsString()
  address?: string;
}
