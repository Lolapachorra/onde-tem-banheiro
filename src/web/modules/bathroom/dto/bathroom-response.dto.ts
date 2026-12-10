import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BathroomSource } from '../../../../domain/bathroom/enums/bathroom-source.enum';
import { BathroomGenderEnum } from '../../../../domain/bathroom/enums/gender.enum';

class LocationDto {
  @ApiProperty({ example: -23.5614 })
  lat!: number;

  @ApiProperty({ example: -46.6559 })
  lng!: number;
}

export class BathroomResponseDto {
  @ApiProperty({ format: 'uuid' })
  id!: string;

  @ApiProperty({ type: LocationDto })
  location!: LocationDto;

  @ApiPropertyOptional()
  name?: string;

  @ApiPropertyOptional()
  address?: string;

  @ApiPropertyOptional()
  isPublic?: boolean;

  @ApiPropertyOptional()
  isAccessible?: boolean;

  @ApiPropertyOptional()
  hasBabyChanging?: boolean;

  @ApiPropertyOptional()
  requiresPayment?: boolean;

  @ApiPropertyOptional()
  requiresKey?: boolean;

  @ApiPropertyOptional({ description: 'No formato `opening_hours` do OSM.' })
  openingHours?: string;

  @ApiPropertyOptional({ enum: BathroomGenderEnum })
  gender?: BathroomGenderEnum;

  @ApiPropertyOptional()
  level?: string;

  @ApiPropertyOptional()
  hasHandwashing?: boolean;

  @ApiPropertyOptional()
  hasPaperSupplied?: boolean;

  @ApiPropertyOptional()
  hasSoap?: boolean;

  @ApiPropertyOptional()
  operator?: string;

  @ApiProperty({ enum: BathroomSource })
  source!: BathroomSource;

  @ApiPropertyOptional({ example: 'node/123', description: 'Id na fonte de origem.' })
  sourceId?: string;

  @ApiPropertyOptional()
  verifiedAt?: Date;

  @ApiPropertyOptional()
  contributedBy?: string;

  @ApiPropertyOptional()
  createdAt?: Date;

  @ApiPropertyOptional()
  updatedAt?: Date;
}
