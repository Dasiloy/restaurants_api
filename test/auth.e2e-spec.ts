import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request = require('supertest');
import { AppModule } from './../src/app.module';
import * as mongoose from 'mongoose';

describe('AuthController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    await mongoose.connect(process.env.DB_URI_LOCAL);
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  });

  beforeEach(async () => {
    await mongoose.connection.db.collection('users').deleteMany({});
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  describe('/signup (POST)', () => {
    it('signs up a new user', async () => {
      return request(app.getHttpServer())
        .post('/auth/signup')
        .send({
          name: 'Ghulam Abbas',
          email: 'ghulam@gmail.com',
          password: '123345',
        })
        .expect(201)
        .then((res) => {
          expect(res.body.token).toBeDefined();
        });
    });

    it('throws for duplicate user', async () => {
      await request(app.getHttpServer()).post('/auth/signup').send({
        name: 'Ghulam Abbas',
        email: 'ghulam@gmail.com',
        password: '123345',
      });
      return request(app.getHttpServer())
        .post('/auth/signup')
        .send({
          name: 'Ghulam Abbas',
          email: 'ghulam@gmail.com',
          password: '123345',
        })
        .expect(409)
        .then((res) => {
          expect(res.body.token).not.toBeDefined();
          expect(res.body.message).toBe('Duplicate Email entered.');
        });
    });
  });

  describe('/login (POST)', () => {
    it('throws for missing account email', async () => {
      await request(app.getHttpServer()).post('/auth/signup').send({
        name: 'Ghulam Abbas',
        email: 'ghulam@gmail.com',
        password: '123345',
      });
      const res = request(app.getHttpServer()).post('/auth/login').send({
        email: 'ghulam2@gmail.com',
        password: '123345',
      });
      expect((await res).status).toEqual(401);
      expect((await res).body.message).toBe(
        'Invalid email address or password.',
      );
    });

    it('throws for invalid password credential', async () => {
      await request(app.getHttpServer()).post('/auth/signup').send({
        name: 'Ghulam Abbas',
        email: 'ghulam@gmail.com',
        password: '123345',
      });
      const res = request(app.getHttpServer()).post('/auth/login').send({
        email: 'ghulam@gmail.com',
        password: '1233456',
      });
      expect((await res).status).toEqual(401);
      expect((await res).body.message).toBe(
        'Invalid email address or password.',
      );
    });

    it('logs user in with token', async () => {
      await request(app.getHttpServer()).post('/auth/signup').send({
        name: 'Ghulam Abbas',
        email: 'ghulam@gmail.com',
        password: '123345',
      });
      const res = request(app.getHttpServer()).post('/auth/login').send({
        email: 'ghulam@gmail.com',
        password: '123345',
      });
      expect((await res).status).toEqual(201);
      expect((await res).body.token).toBeDefined();
    });
  });
});
