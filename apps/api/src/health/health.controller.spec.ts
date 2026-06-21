import { ConfigService } from '@nestjs/config';
import { ServiceUnavailableException } from '@nestjs/common';
import type { Environment } from '../config/configuration';
import { HealthController } from './health.controller';

describe('HealthController', () => {
  const baseEnvironment: Environment = {
    nodeEnv: 'test',
    port: 3000,
    version: 'test-version',
    corsOrigins: [],
    database: {
      mode: 'memory',
      host: 'localhost',
      port: 5432,
      name: 'test',
      user: 'test',
      password: '',
    },
  };
  const memoryConfig = new ConfigService<Environment, true>(baseEnvironment);

  it('reports health, liveness, readiness, and version', async () => {
    const controller = new HealthController(memoryConfig, null);
    expect(controller.health().status).toBe('ok');
    expect(controller.liveness()).toEqual({ status: 'alive' });
    await expect(controller.readiness()).resolves.toEqual({
      status: 'ready',
      database: 'memory',
    });
    expect(controller.version()).toEqual({
      version: 'test-version',
      environment: 'test',
    });
  });

  it('reports unavailable when postgres is disconnected', async () => {
    const config = new ConfigService<Environment, true>({
      ...baseEnvironment,
      database: { ...baseEnvironment.database, mode: 'postgres' },
    });
    const controller = new HealthController(config, null);
    await expect(controller.readiness()).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('checks postgres connectivity', async () => {
    const config = new ConfigService<Environment, true>({
      ...baseEnvironment,
      database: { ...baseEnvironment.database, mode: 'postgres' },
    });
    const query = jest.fn().mockResolvedValue([{ result: 1 }]);
    const controller = new HealthController(config, {
      isInitialized: true,
      query,
    } as never);
    await expect(controller.readiness()).resolves.toEqual({
      status: 'ready',
      database: 'postgres',
    });
    expect(query).toHaveBeenCalledWith('SELECT 1');
  });
});
