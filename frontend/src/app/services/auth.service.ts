import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
export interface Profile {
 isProvisional?:boolean;
 ndcId?: string | null; ndc?: {id:string;name:string;country:string;isProvisional?:boolean}|null;
 id: string; fullName: string; country: string; position: string; institution: string; avatarUrl: string | null;
 biography: string; expertise: string[]; technologies: string[]; interests: string[]; createdAt: string;
 email?: string | null; role?: 'USER' | 'ADMIN';
}
export type ProfileInput = Pick<Profile, 'fullName' | 'country' | 'position' | 'institution' | 'avatarUrl' | 'biography' | 'expertise' | 'technologies' | 'interests' | 'ndcId'>;
export function errorMessage(error: unknown): string {
 if (!(error instanceof HttpErrorResponse)) return 'Ocurrió un error. Inténtalo nuevamente.';
 if (!error.status) return 'No se pudo conectar con el servidor. Comprueba que la API esté disponible.';
 if (error.status === 429) return 'Demasiadas solicitudes. Espera un minuto e inténtalo nuevamente.';
 const message = error.error?.message;
 return Array.isArray(message) ? message.join(' · ') : typeof message === 'string' ? message : 'No se pudo completar la solicitud.';
}
@Injectable({ providedIn: 'root' })
export class AuthService {
 private readonly http = inject(HttpClient);
 readonly user = signal<Profile | null>(null);
 readonly signedIn = computed(() => !!this.user());
 private restored = false;
 async restore() {
   if (this.restored) return !!this.user();
   try { this.user.set(await firstValueFrom(this.http.get<Profile>('/api/users/me'))); this.restored = true; return true; }
   catch (e) { if (e instanceof HttpErrorResponse && e.status === 401) { this.restored = true; return false; } throw e; }
 }
 async login(email: string, password: string) { this.user.set(await firstValueFrom(this.http.post<Profile>('/api/auth/login', { email, password }))); this.restored = true; }
 async register(data: ProfileInput & { email: string; password: string }) { this.user.set(await firstValueFrom(this.http.post<Profile>('/api/auth/register', data))); this.restored = true; }
 async logout() { await firstValueFrom(this.http.post('/api/auth/logout', {})); this.user.set(null); this.restored = true; }
 async save(data: ProfileInput) { this.user.set(await firstValueFrom(this.http.patch<Profile>('/api/users/me', data))); }
 profile(id: string) { return firstValueFrom(this.http.get<Profile>(`/api/users/${encodeURIComponent(id)}`)); }
 summary() { return firstValueFrom(this.http.get<{ members: number }>('/api/users/admin/summary')); }
 clear() { this.user.set(null); this.restored = true; }
}
