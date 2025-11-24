import { Controller, Get, Param, UseInterceptors } from '@nestjs/common';
import { GetBathroomByIdUseCase } from 'src/application/use-cases/bathroom/get-bathroom-by-id.usecase';
import { Bathroom } from 'src/domain/bathroom/entities/bathroom.entity';
import { SerializeInterceptor } from '../interceptors/serialize.interceptor';

@Controller('bathroom')
@UseInterceptors(SerializeInterceptor)
export class BathroomController {
  constructor(
    private readonly getBathroomByIdUseCase: GetBathroomByIdUseCase,
  ) {}

  @Get(':id')
  async getBathroomById(@Param('id') id: string): Promise<Bathroom | null> {
    return await this.getBathroomByIdUseCase.execute(id);
  }
}
