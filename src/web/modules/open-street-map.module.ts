import { Module } from '@nestjs/common';
import { OpenStreetMapService } from 'src/infra/open-street-map/service/open-street-map.service';

@Module({
  providers: [
    {
      provide: 'IBathroomExternalSource',
      useClass: OpenStreetMapService,
    },
  ],
  exports: ['IBathroomExternalSource'],
})
export class OpenStreetMapModule {}
