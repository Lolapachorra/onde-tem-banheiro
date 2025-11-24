import { Module } from '@nestjs/common';
import { OpenStreetMapModule } from './web/modules/open-street-map.module';
import { BathroomModule } from './web/modules/bathroom.module';

@Module({
  imports: [OpenStreetMapModule, BathroomModule],
})
export class AppModule {}
