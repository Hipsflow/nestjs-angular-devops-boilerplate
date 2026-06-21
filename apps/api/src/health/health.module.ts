import { Module } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { HealthController } from './health.controller';

const dataSourceProvider = {
  provide: 'OPTIONAL_DATA_SOURCE',
  inject: [{ token: DataSource, optional: true }],
  useFactory: (dataSource?: DataSource) => dataSource ?? null,
};

@Module({
  controllers: [HealthController],
  providers: [dataSourceProvider],
})
export class HealthModule {}
