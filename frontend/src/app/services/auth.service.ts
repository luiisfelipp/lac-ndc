import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpContext, HttpContextToken } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
export const SESSION_PROBE = new HttpContextToken<boolean>(() => false);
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
 private restoreRequest?: Promise<boolean>;
 restore(): Promise<boolean> {
   if (this.restored) return Promise.resolve(!!this.user());
   return this.restoreRequest ??= this.restoreSession().finally(() => { this.restoreRequest = undefined; });
 }
 private async restoreSession(): Promise<boolean> {
   try {
     const user = await firstValueFrom(this.http.get<Profile>('/api/users/me', { context: new HttpContext().set(SESSION_PROBE, true) }));
     if (!this.restored) { this.user.set(user); this.restored = true; }
     return !!this.user();
   } catch (e) {
     if (e instanceof HttpErrorResponse && e.status === 401) {
       if (!this.restored) { this.user.set(null); this.restored = true; }
       return !!this.user();
     }
     throw e;
   }
 }
 async login(email: string, password: string) { this.user.set(await firstValueFrom(this.http.post<Profile>('/api/auth/login', { email, password }))); this.restored = true; }
 async register(data: ProfileInput & { email: string; password: string }):Promise<'pending'|'active'> { const result=await firstValueFrom(this.http.post<Profile|{pendingApproval:true}>('/api/auth/register',data)); if('pendingApproval' in result)return 'pending'; this.user.set(result); this.restored=true; return 'active'; }
 async logout() { await firstValueFrom(this.http.post('/api/auth/logout', {})); this.user.set(null); this.restored = true; }
 async uploadProfilePhoto(imageBase64:string):Promise<string> {
   const result=await firstValueFrom(this.http.post<{avatarUrl:string}>('/api/users/me/photo',{imageBase64}));
   this.user.update(user=>user?{...user,avatarUrl:result.avatarUrl}:user);
   return result.avatarUrl;
 }
 async save(data: ProfileInput) {
   // Photo updates have their own endpoint; stale form fields must never revert them.
   const {avatarUrl:_avatarUrl,...professional}=data;
   const saved=await firstValueFrom(this.http.patch<Profile>('/api/users/me',professional));
   this.user.set({...saved,avatarUrl:this.user()?.avatarUrl??saved.avatarUrl});
 }
 profile(id: string) { return firstValueFrom(this.http.get<Profile>(`/api/users/${encodeURIComponent(id)}`)); }
 summary() { return firstValueFrom(this.http.get<{ members: number }>('/api/users/admin/summary')); }
 clear() { this.user.set(null); this.restored = true; }
}
