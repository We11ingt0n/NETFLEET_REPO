import { IsNumber, IsString, IsUUID, Min } from 'class-validator';

export class InstallTireDto {
  @IsUUID()
  vehicleId: string;

  @IsString()
  position: string;

  @IsNumber()
  @Min(0)
  kmAtInstall: number;
}
