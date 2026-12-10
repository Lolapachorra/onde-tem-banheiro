import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsLatitude, IsLongitude, IsNumber, Max, Min } from 'class-validator';

export const MAX_SEARCH_RADIUS_IN_METERS = 25_000;

export class SearchBathroomsQueryDto {
  @ApiProperty({ example: -23.5614 })
  @Type(() => Number)
  @IsLatitude({ message: 'latitude inválida' })
  latitude!: number;

  @ApiProperty({ example: -46.6559 })
  @Type(() => Number)
  @IsLongitude({ message: 'longitude inválida' })
  longitude!: number;

  @ApiProperty({ example: 1000, minimum: 1, maximum: MAX_SEARCH_RADIUS_IN_METERS })
  @Type(() => Number)
  @IsNumber({}, { message: 'radiusInMeters deve ser um número' })
  @Min(1, { message: 'radiusInMeters deve ser no mínimo 1' })
  @Max(MAX_SEARCH_RADIUS_IN_METERS, { message: `radiusInMeters deve ser no máximo ${MAX_SEARCH_RADIUS_IN_METERS}` })
  radiusInMeters!: number;
}
