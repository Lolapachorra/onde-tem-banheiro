import { Module } from '@nestjs/common';
import { GetBathroomsExternalUseCase } from 'src/application/use-cases/bathroom/get-bathrooms.usecase';
import { OpenStreetMapModule } from './open-street-map.module';
import { BathroomController } from '../controllers/bathroom.controller';
import { GetBathroomByIdUseCase } from 'src/application/use-cases/bathroom/get-bathroom-by-id.usecase';

@Module({
  imports: [OpenStreetMapModule],
  controllers: [BathroomController],
  providers: [GetBathroomsExternalUseCase, GetBathroomByIdUseCase],
})
export class BathroomModule {}
