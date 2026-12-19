import * as path from 'node:path';
import { DataSource, type DataSourceOptions } from 'typeorm';
import ApplicationEnv from '../../../../config/env';
import { BathroomTypeormEntity } from './entities/bathroom-typeorm.entity';

/** Usado pelo TypeOrmModule (app) e pelo CLI do TypeORM (migrations). */
export const ondeTemBanheiroDataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  url: ApplicationEnv.PostgreUrl,
  entities: [BathroomTypeormEntity],
  migrations: [path.resolve(__dirname, 'migrations', '*.js')],
  ssl: {
    rejectUnauthorized: false,
  },
};

export const OndeTemBanheiroDataSource = new DataSource(ondeTemBanheiroDataSourceOptions);
