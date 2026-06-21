import 'reflect-metadata';
import { plainToInstance, Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
  validateSync,
} from 'class-validator';

class EnvironmentVariables {
  @IsOptional() @IsIn(['development', 'test', 'production']) NODE_ENV =
    'development';
  @IsOptional() @IsInt() @Min(1) @Type(() => Number) API_PORT = 3000;
  @IsOptional() @IsIn(['memory', 'postgres']) DATABASE_MODE = 'memory';
  @IsOptional() @IsString() DATABASE_HOST = 'localhost';
  @IsOptional() @IsInt() @Type(() => Number) DATABASE_PORT = 5432;
  @IsOptional() @IsString() DATABASE_NAME = 'boilerplate';
  @IsOptional() @IsString() DATABASE_USER = 'boilerplate';
  @IsOptional() @IsString() DATABASE_PASSWORD = '';
}

export interface Environment {
  nodeEnv: string;
  port: number;
  version: string;
  corsOrigins: string[];
  database: {
    mode: 'memory' | 'postgres';
    host: string;
    port: number;
    name: string;
    user: string;
    password: string;
  };
}

export function validateEnvironment(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validated, { skipMissingProperties: false });
  if (errors.length > 0) throw new Error(errors.toString());
  if (validated.DATABASE_MODE === 'postgres' && !validated.DATABASE_PASSWORD) {
    throw new Error(
      'DATABASE_PASSWORD is required when DATABASE_MODE=postgres',
    );
  }
  return validated;
}

export const configuration = (): Environment => ({
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.API_PORT ?? 3000),
  version: process.env.APP_VERSION ?? '1.0.0',
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:4200')
    .split(',')
    .map((value) => value.trim()),
  database: {
    mode: (process.env.DATABASE_MODE ?? 'memory') as 'memory' | 'postgres',
    host: process.env.DATABASE_HOST ?? 'localhost',
    port: Number(process.env.DATABASE_PORT ?? 5432),
    name: process.env.DATABASE_NAME ?? 'boilerplate',
    user: process.env.DATABASE_USER ?? 'boilerplate',
    password: process.env.DATABASE_PASSWORD ?? '',
  },
});
