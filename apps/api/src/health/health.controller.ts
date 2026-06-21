import {
  Controller,
  Get,
  Inject,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import type { Environment } from '../config/configuration';

@ApiTags('health')
@Controller('api')
export class HealthController {
  constructor(
    private readonly config: ConfigService<Environment, true>,
    @Inject('OPTIONAL_DATA_SOURCE')
    private readonly dataSource: DataSource | null,
  ) {}

  @Get('health')
  @ApiOkResponse({ description: 'Aggregated service health' })
  health(): { status: string; timestamp: string } {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Get('health/liveness')
  liveness(): { status: string } {
    return { status: 'alive' };
  }

  @Get('health/readiness')
  async readiness(): Promise<{ status: string; database: string }> {
    const mode = this.config.get('database.mode', { infer: true });
    if (mode === 'postgres') {
      if (!this.dataSource?.isInitialized)
        throw new ServiceUnavailableException('Database is not ready');
      await this.dataSource.query('SELECT 1');
    }
    return { status: 'ready', database: mode };
  }

  @Get('version')
  version(): { version: string; environment: string } {
    return {
      version: this.config.get('version', { infer: true }),
      environment: this.config.get('nodeEnv', { infer: true }),
    };
  }
}
