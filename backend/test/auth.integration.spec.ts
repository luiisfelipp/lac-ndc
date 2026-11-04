import 'reflect-metadata';
import 'dotenv/config';
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { randomUUID } from 'node:crypto';
import { AppModule } from '../src/app.module';
import { setup } from '../src/setup';
import { PrismaService } from '../src/prisma/prisma.service';
describe('PostgreSQL HTTP integration', () => {
 let app: INestApplication, db: PrismaService;
 const origin = 'http://localhost:4200', suffix = randomUUID();
 const data = { email: `member-${suffix}@example.org`, password: 'a-strong-test-password', fullName: 'Integration Member', country: 'Chile', position: 'Analyst', institution: 'Test institution', avatarUrl: null, biography: '', expertise: ['Seismology'], technologies: ['Python'], interests: [] };
 let cookie: string[], id: string, otherCookie: string[];
 const created: string[] = [];
 const post = (path: string) => request(app.getHttpServer()).post(`/api${path}`).set('Origin', origin);
 beforeAll(async () => {
   if (!process.env.DATABASE_URL?.includes('lac_ndc_test')) throw new Error('Integration tests require a dedicated DATABASE_URL containing lac_ndc_test.');
   process.env.JWT_SECRET ||= 'integration-only-secret-32-characters-minimum';
   process.env.FRONTEND_ORIGIN = origin;
   const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
   app = module.createNestApplication(); setup(app); await app.init(); db = app.get(PrismaService);
 }, 30000);
 afterAll(async () => { if(db) await db.user.deleteMany({ where: { id: { in: created } } }); await app?.close(); });
 it('rejects unauthenticated profiles and forged roles', async () => {
   await request(app.getHttpServer()).get('/api/users/me').expect(401);
   await post('/auth/register').send({ ...data, role: 'ADMIN' }).expect(400);
 });
 it('registers with a secure hash, private cookie and normalized unique email', async () => {
   const res = await post('/auth/register').send({ ...data, email: data.email.toUpperCase() }).expect(201);
   id = res.body.id; created.push(id); cookie = res.headers['set-cookie'] as unknown as string[];
   expect(res.body.role).toBe('USER'); expect(res.body.passwordHash).toBeUndefined();
   expect(cookie[0]).toContain('HttpOnly'); expect(cookie[0]).toContain('SameSite=Lax');
   expect((await db.user.findUniqueOrThrow({ where: { id } })).passwordHash).toMatch(/^\$argon2id\$/);
   await post('/auth/register').send(data).expect(409);
 });
 it('protects admin routes and rejects cross-origin mutations', async () => {
   await request(app.getHttpServer()).get('/api/users/admin/summary').set('Cookie', cookie).expect(403);
   await request(app.getHttpServer()).patch('/api/users/me').set('Cookie', cookie).set('Origin', 'https://evil.example').send(data).expect(403);
 });
 it('reads and edits the current profile; rejects mass assignment', async () => {
   await request(app.getHttpServer()).get('/api/users/me').set('Cookie', cookie).expect(200);
   const { email, password, ...profile } = data;
   await request(app.getHttpServer()).patch('/api/users/me').set('Cookie', cookie).set('Origin', origin).send({ ...profile, role: 'ADMIN' }).expect(400);
   const res = await request(app.getHttpServer()).patch('/api/users/me').set('Cookie', cookie).set('Origin', origin).send({ ...profile, biography: 'Updated biography' }).expect(200);
   expect(res.body.biography).toBe('Updated biography');
 });
 it('allows another member to read only public fields, never edit', async () => {
   const res = await post('/auth/register').send({ ...data, email: `other-${suffix}@example.org` }).expect(201);
   created.push(res.body.id); otherCookie = res.headers['set-cookie'] as unknown as string[];
   const publicRes = await request(app.getHttpServer()).get(`/api/users/${id}`).set('Cookie', otherCookie).expect(200);
   expect(publicRes.body.id).toBe(id); for(const field of ['passwordHash', 'email', 'role', 'sessions']) expect(publicRes.body[field]).toBeUndefined();
   await request(app.getHttpServer()).patch(`/api/users/${id}`).set('Cookie', otherCookie).set('Origin', origin).send({ fullName: 'Hacked' }).expect(404);
 });
 it('checks roles from database, supports login, and invalidates logged-out JWT', async () => {
   await db.user.update({ where: { id }, data: { role: 'ADMIN' } });
   await request(app.getHttpServer()).get('/api/users/admin/summary').set('Cookie', cookie).expect(200);
   await post('/auth/login').send({ email: data.email, password: 'wrong' }).expect(401);
   const login = await post('/auth/login').send({ email: data.email, password: data.password }).expect(200);
   const loggedIn = login.headers['set-cookie'] as unknown as string[];
   await post('/auth/logout').set('Cookie', loggedIn).send({}).expect(204);
   await request(app.getHttpServer()).get('/api/users/me').set('Cookie', loggedIn).expect(401);
 });
});
