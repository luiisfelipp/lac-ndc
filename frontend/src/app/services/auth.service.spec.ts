import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { AuthService } from './auth.service';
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
});
