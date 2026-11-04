import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { ProfileDto, RegisterDto } from '../src/users/user.dto';
import { UsersService, publicProfile } from '../src/users/users.service';
import { RolesGuard } from '../src/auth/roles.guard';
import { Reflector } from '@nestjs/core';
const profile = { fullName: 'Test Member', country: 'Chile', position: '', institution: '', biography: '', avatarUrl: null, expertise: [], technologies: [], interests: [] };
describe('Security boundaries', () => {
 it('rejects privilege and identity fields in registration', async () => {
   const dto = plainToInstance(RegisterDto, { ...profile, email: ' MEMBER@EXAMPLE.ORG ', password: 'long-password-123', role: 'ADMIN', userId: 'another-user' });
   expect(dto.email).toBe('member@example.org');
   const errors = await validate(dto, { whitelist: true, forbidNonWhitelisted: true });
   expect(errors.map(e => e.property)).toEqual(expect.arrayContaining(['role', 'userId']));
 });
 it('rejects unsafe avatar protocols and excessive tags', async () => {
   const errors = await validate(plainToInstance(ProfileDto, { ...profile, avatarUrl: 'javascript:alert(1)', expertise: Array.from({length:16}, (_,i) => `${i}`) }));
   expect(errors.map(e => e.property)).toEqual(expect.arrayContaining(['avatarUrl', 'expertise']));
 });
 it('never includes email, roles or password hashes in public projection', () => {
   expect(publicProfile).not.toHaveProperty('passwordHash'); expect(publicProfile).not.toHaveProperty('email'); expect(publicProfile).not.toHaveProperty('role');
 });
 it('updates only the authenticated identity and allowlisted fields', async () => {
   const update = jest.fn().mockResolvedValue({});
   const service = new UsersService({ user: { update } } as any);
   await service.update('authenticated-id', { ...profile, role: 'ADMIN', id: 'victim-id' } as any);
   const args = update.mock.calls[0][0];
   expect(args.where.id).toBe('authenticated-id'); expect(args.data).not.toHaveProperty('role'); expect(args.data).not.toHaveProperty('id');
 });
 it('enforces current role through RolesGuard', () => {
   const reflector = { getAllAndOverride: () => ['ADMIN'] } as unknown as Reflector;
   const guard = new RolesGuard(reflector);
   const context = (role: string) => ({ getHandler: () => {}, getClass: () => {}, switchToHttp: () => ({ getRequest: () => ({ user: { role } }) }) }) as any;
   expect(guard.canActivate(context('USER'))).toBe(false); expect(guard.canActivate(context('ADMIN'))).toBe(true);
 });
});
