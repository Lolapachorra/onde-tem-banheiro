import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Query,
  UseInterceptors,
} from '@nestjs/common';
import { GetBathroomByIdUseCase } from 'src/application/use-cases/bathroom/get-bathroom-by-id.usecase';
import { Bathroom } from 'src/domain/bathroom/entities/bathroom.entity';
import { SerializeInterceptor } from '../interceptors/serialize.interceptor';
import { GetBathroomQueryDto } from '../dto/get-bathroom-query.dto';

@Controller('bathroom')
@UseInterceptors(SerializeInterceptor)
export class BathroomController {
  constructor(
    private readonly getBathroomByIdUseCase: GetBathroomByIdUseCase,
  ) {}

  @Get(':id')
  async getBathroomById(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: GetBathroomQueryDto,
  ): Promise<Bathroom> {
    return await this.getBathroomByIdUseCase.execute(id, query.source);
  }
}
