import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { GetBathroomByIdUseCase } from '../../../../application/bathroom/use-cases/get-bathroom-by-id.usecase';
import { SearchBathroomsUseCase } from '../../../../application/bathroom/use-cases/search-bathrooms.usecase';
import type { Bathroom } from '../../../../domain/bathroom/entities/bathroom.entity';
import { ApiOperationAndResponse } from '../../../swagger/decorators/api-operation.decorator';
import { BadRequestErrorSchema, NotFoundErrorSchema } from '../../../swagger/schemas/errors-schemas';
import { BathroomResponseDto, SearchBathroomsQueryDto } from '../dto';

@ApiTags('Bathroom')
@Controller('bathroom')
export class BathroomController {
  constructor(
    private readonly getBathroomById: GetBathroomByIdUseCase,
    private readonly searchBathrooms: SearchBathroomsUseCase,
  ) {}

  @Get('search')
  @ApiOperationAndResponse({
    summary: 'Banheiros dentro do raio, do mais perto para o mais longe (até 200)',
    description: 'OK',
    type: [BathroomResponseDto],
    errorResponses: [BadRequestErrorSchema],
  })
  search(@Query() query: SearchBathroomsQueryDto): Promise<Bathroom[]> {
    return this.searchBathrooms.execute(query.latitude, query.longitude, query.radiusInMeters);
  }

  @Get(':id')
  @ApiOperationAndResponse({
    summary: 'Busca um banheiro pelo id',
    description: 'OK',
    type: BathroomResponseDto,
    errorResponses: [BadRequestErrorSchema, NotFoundErrorSchema],
  })
  findById(@Param('id', new ParseUUIDPipe()) id: string): Promise<Bathroom> {
    return this.getBathroomById.execute(id);
  }
}
