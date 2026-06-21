import { validateEnvironment } from './configuration';

describe('environment validation', () => {
  it('converts numeric environment strings', () => {
    const environment = validateEnvironment({
      API_PORT: '3000',
      DATABASE_PORT: '5432',
    });
    expect(environment.API_PORT).toBe(3000);
    expect(environment.DATABASE_PORT).toBe(5432);
  });

  it('requires a PostgreSQL password', () => {
    expect(() => validateEnvironment({ DATABASE_MODE: 'postgres' })).toThrow(
      'DATABASE_PASSWORD is required',
    );
  });
});
