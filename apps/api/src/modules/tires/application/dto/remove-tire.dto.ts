import { IsNumber, Min } from 'class-validator';

export class RemoveTireDto {
  @IsNumber()
  @Min(0)
  kmAtRemoval: number;
}
