import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { Environment } from '../config/configuration';
import { CreateExamplesTable1760000000000 } from './migrations/1760000000000-create-examples-table';

const databaseImports =
  process.env.DATABASE_MODE === 'postgres'
    ? [
        TypeOrmModule.forRootAsync({
          inject: [ConfigService],
          useFactory: (config: ConfigService<Environment, true>) => {
            const database = config.get('database', { infer: true });
            return {
              type: 'postgres' as const,
              host: database.host,
              port: database.port,
              database: database.name,
              username: database.user,
              password: database.password,
              autoLoadEntities: true,
              synchronize: false,
              migrationsRun: true,
              migrations: [CreateExamplesTable1760000000000],
              ssl:
                process.env.DATABASE_SSL === 'true'
                  ? { rejectUnauthorized: true }
                  : false,
            };
          },
        }),
      ]
    : [];

@Module({ imports: databaseImports, exports: databaseImports })
export class DatabaseModule {}
