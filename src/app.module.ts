import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ondeTemBanheiroDataSourceOptions } from './infra/database/typeorm/onde-tem-banheiro/connection';
import { BathroomModule } from './web/modules/bathroom/bathroom.module';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({ useFactory: () => ondeTemBanheiroDataSourceOptions }),
    ScheduleModule.forRoot(),
    BathroomModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
