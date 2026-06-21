import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Example } from './example.entity';
import { ExamplesController } from './examples.controller';
import {
  EXAMPLES_REPOSITORY,
  MemoryExamplesRepository,
  PostgresExamplesRepository,
} from './examples.repository';
import { ExamplesService } from './examples.service';

const postgres = process.env.DATABASE_MODE === 'postgres';

@Module({
  imports: postgres ? [TypeOrmModule.forFeature([Example])] : [],
  controllers: [ExamplesController],
  providers: [
    ExamplesService,
    postgres ? PostgresExamplesRepository : MemoryExamplesRepository,
    {
      provide: EXAMPLES_REPOSITORY,
      useExisting: postgres
        ? PostgresExamplesRepository
        : MemoryExamplesRepository,
    },
  ],
})
export class ExamplesModule {}
