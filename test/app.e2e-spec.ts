import { INestApplication } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { configureApp } from '../src/app.setup';
import { AppModule } from '../src/app.module';
import { seedDatabase } from '../prisma/seed-data';

describe('LedgerGuard API', () => {
  let app: INestApplication;
  const prisma = new PrismaClient();

  beforeAll(async () => {
    await seedDatabase(prisma);

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app, false);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
    await prisma.$disconnect();
  });

  it('logs in with seeded admin credentials', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'admin@ledgerguard.local',
        password: 'Admin123!',
      })
      .expect(200);

    expect(response.body.accessToken).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({
      email: 'admin@ledgerguard.local',
      role: 'admin',
      isActive: true,
    });
  });

  it('allows viewer access to dashboard but not records', async () => {
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'viewer@ledgerguard.local',
        password: 'Viewer123!',
      });

    const token = loginResponse.body.accessToken;

    await request(app.getHttpServer())
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/financial-records')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('allows analyst to read records but blocks user management', async () => {
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'analyst@ledgerguard.local',
        password: 'Analyst123!',
      });

    const token = loginResponse.body.accessToken;

    const recordsResponse = await request(app.getHttpServer())
      .get('/api/financial-records?type=income')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    expect(Array.isArray(recordsResponse.body)).toBe(true);

    await request(app.getHttpServer())
      .get('/api/users')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('blocks inactive users from login and protected routes', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'inactive.viewer@ledgerguard.local',
        password: 'Viewer123!',
      })
      .expect(401);

    const viewerLoginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'viewer@ledgerguard.local',
        password: 'Viewer123!',
      })
      .expect(200);

    const adminLoginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'admin@ledgerguard.local',
        password: 'Admin123!',
      })
      .expect(200);

    const usersResponse = await request(app.getHttpServer())
      .get('/api/users')
      .set('Authorization', `Bearer ${adminLoginResponse.body.accessToken}`)
      .expect(200);

    const viewer = usersResponse.body.find(
      (user: { email: string }) => user.email === 'viewer@ledgerguard.local',
    );

    await request(app.getHttpServer())
      .patch(`/api/users/${viewer.id}`)
      .set('Authorization', `Bearer ${adminLoginResponse.body.accessToken}`)
      .send({
        isActive: false,
      })
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/dashboard/summary')
      .set('Authorization', `Bearer ${viewerLoginResponse.body.accessToken}`)
      .expect(401);
  });

  it('prevents admin self-deactivation and self-delete', async () => {
    const adminLoginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'admin@ledgerguard.local',
        password: 'Admin123!',
      })
      .expect(200);

    const token = adminLoginResponse.body.accessToken;
    const adminId = adminLoginResponse.body.user.id;

    await request(app.getHttpServer())
      .patch(`/api/users/${adminId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        isActive: false,
      })
      .expect(403);

    await request(app.getHttpServer())
      .delete(`/api/users/${adminId}`)
      .set('Authorization', `Bearer ${token}`)
      .expect(403);

    await request(app.getHttpServer())
      .patch(`/api/users/${adminId}`)
      .set('Authorization', `Bearer ${token}`)
      .send({
        role: 'viewer',
      })
      .expect(403);
  });

  it('allows admin to create a financial record', async () => {
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'admin@ledgerguard.local',
        password: 'Admin123!',
      })
      .expect(200);

    const token = loginResponse.body.accessToken;

    const response = await request(app.getHttpServer())
      .post('/api/financial-records')
      .set('Authorization', `Bearer ${token}`)
      .send({
        type: 'income',
        category: 'bonus',
        amount: 250.5,
        description: 'Quarterly bonus',
        transactionDate: '2026-03-29T10:00:00.000Z',
      })
      .expect(201);

    expect(response.body).toMatchObject({
      type: 'income',
      category: 'bonus',
      amount: '250.50',
    });
  });

  it('returns validation errors for invalid financial record input', async () => {
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'admin@ledgerguard.local',
        password: 'Admin123!',
      })
      .expect(200);

    await request(app.getHttpServer())
      .post('/api/financial-records')
      .set('Authorization', `Bearer ${loginResponse.body.accessToken}`)
      .send({
        type: 'income',
        category: 'bonus',
        amount: -5,
        transactionDate: 'not-a-date',
      })
      .expect(400);
  });

  it('rejects invalid date ranges in filtered queries', async () => {
    const loginResponse = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'analyst@ledgerguard.local',
        password: 'Analyst123!',
      })
      .expect(200);

    await request(app.getHttpServer())
      .get(
        '/api/financial-records?startDate=2026-03-31T00:00:00.000Z&endDate=2026-01-01T00:00:00.000Z',
      )
      .set('Authorization', `Bearer ${loginResponse.body.accessToken}`)
      .expect(400);
  });
});
