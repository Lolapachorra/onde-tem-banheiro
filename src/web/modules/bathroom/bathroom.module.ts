import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BATHROOM_DI } from '../../../application/bathroom/di-tokens';
import { GetBathroomByIdUseCase } from '../../../application/bathroom/use-cases/get-bathroom-by-id.usecase';
import { SearchBathroomsUseCase } from '../../../application/bathroom/use-cases/search-bathrooms.usecase';
import { SyncOsmBathroomsUseCase } from '../../../application/bathroom/use-cases/sync-osm-bathrooms.usecase';
import { BathroomTypeormEntity } from '../../../infra/database/typeorm/onde-tem-banheiro/entities/bathroom-typeorm.entity';
import { TypeormBathroomRepository } from '../../../infra/database/typeorm/onde-tem-banheiro/repositories/typeorm-bathroom.repository';
import { OsmSyncJob } from '../../../infra/jobs/osm-sync.job';
import { OpenStreetMapService } from '../../../infra/open-street-map/service/open-street-map.service';
import { BathroomController } from './controllers';

@Module({
  imports: [TypeOrmModule.forFeature([BathroomTypeormEntity])],
  controllers: [BathroomController],
  providers: [
    { provide: BATHROOM_DI.BathroomRepository, useClass: TypeormBathroomRepository },
    { provide: BATHROOM_DI.BathroomExternalSource, useClass: OpenStreetMapService },
    GetBathroomByIdUseCase,
    SearchBathroomsUseCase,
    SyncOsmBathroomsUseCase,
    OsmSyncJob,
  ],
})
export class BathroomModule {}
