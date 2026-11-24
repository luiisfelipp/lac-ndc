import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { AuthService, SESSION_PROBE } from './auth.service';
describe('Session lifecycle', () => {
 let auth: AuthService, http: HttpTestingController;
 beforeEach(() => { TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] }); auth = TestBed.inject(AuthService); http = TestBed.inject(HttpTestingController); });
 afterEach(() => http.verify());
 it('restores the session from the backend', async () => {
  const pending = auth.restore(); http.expectOne('/api/users/me').flush({ id: 'user', fullName: 'Ana', expertise: [] });
  expect(await pending).toBe(true); expect(auth.user()?.id).toBe('user');
 });
 it('clears the current profile only after server logout', async () => {
  auth.user.set({ id: 'user' } as any);
  const pending = auth.logout(); expect(auth.signedIn()).toBe(true);
  http.expectOne('/api/auth/logout').flush(null, { status: 204, statusText: 'No Content' });
  await pending; expect(auth.signedIn()).toBe(false);
 });
 it('marks a guest session probe without treating it as a failed private action', async () => {
  const pending = auth.restore(); const probe = http.expectOne('/api/users/me');
  expect(probe.request.context.get(SESSION_PROBE)).toBe(true);
  probe.flush(null, {status:401,statusText:'Unauthorized'});
  expect(await pending).toBe(false); expect(auth.user()).toBeNull();
 });
 it('shares concurrent session probes instead of requesting the profile twice', async () => {
  const first = auth.restore(), second = auth.restore();
  http.expectOne('/api/users/me').flush({id:'user',fullName:'Ana'});
  expect(await first).toBe(true); expect(await second).toBe(true);
 });
 it('does not let an old guest probe overwrite a newly completed login', async () => {
  const pending = auth.restore(); const probe = http.expectOne('/api/users/me');
  const login = auth.login('ana@example.org','test-password-long');
  http.expectOne('/api/auth/login').flush({id:'user',fullName:'Ana'});await login;
  probe.flush(null,{status:401,statusText:'Unauthorized'});
  expect(await pending).toBe(true); expect(auth.user()?.id).toBe('user');
 });
});
