import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import type { NextFunction, Request, Response } from 'express';
import type { Server } from 'node:http';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { CorrelationIdMiddleware } from '../src/common/middleware/correlation-id.middleware';

describe('API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    process.env.DATABASE_MODE = 'memory';
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication();
    const correlationIds = new CorrelationIdMiddleware();
    app.use((request: Request, response: Response, next: NextFunction) =>
      correlationIds.use(request, response, next),
    );
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => app.close());

  it('serves operational endpoints with correlation IDs', async () => {
    const server = app.getHttpServer() as Server;
    await request(server)
      .get('/api/health')
      .set('x-correlation-id', 'test-request')
      .expect('x-correlation-id', 'test-request')
      .expect(200)
      .expect(({ body }: { body: { status: string } }) =>
        expect(body.status).toBe('ok'),
      );
    await request(server).get('/api/health/liveness').expect(200);
    await request(server).get('/api/health/readiness').expect(200);
    await request(server).get('/api/version').expect(200);
  });

  it('executes the examples CRUD contract', async () => {
    const server = app.getHttpServer() as Server;
    const create = await request(server)
      .post('/api/examples')
      .send({ title: 'E2E example', description: 'Created in memory' })
      .expect(201);
    const id = (create.body as { id: string }).id;

    await request(server)
      .get('/api/examples')
      .expect(200)
      .expect(({ body }: { body: unknown[] }) => expect(body).toHaveLength(1));
    await request(server).get(`/api/examples/${id}`).expect(200);
    await request(server)
      .patch(`/api/examples/${id}`)
      .send({ title: 'Updated' })
      .expect(200);
    await request(server).delete(`/api/examples/${id}`).expect(204);
    await request(server).get(`/api/examples/${id}`).expect(404);
  });

  it('rejects invalid input', async () => {
    const server = app.getHttpServer() as Server;
    await request(server)
      .post('/api/examples')
      .send({ title: '', unexpected: true })
      .expect(400);
  });
});
