import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { AuthService, SESSION_PROBE } from '../services/auth.service';

// Public pages restore a session when present, but remain available to visitors.
export const publicGuard: CanActivateFn = async () => {
 const auth = inject(AuthService);
 try { await auth.restore(); } catch { /* The public content works without the API. */ }
 return true;
};
export const authGuard: CanActivateFn = async (_route, state) => {
 const auth = inject(AuthService), router = inject(Router);
 try { return await auth.restore() || router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } }); }
 catch { return router.createUrlTree(['/login'], { queryParams: { unavailable: '1', returnUrl: state.url } }); }
};
export const adminGuard:CanActivateFn=async()=>{const auth=inject(AuthService),router=inject(Router);try{await auth.restore();return auth.user()?.role==='ADMIN'||router.createUrlTree(['/']);}catch{return router.createUrlTree(['/login'],{queryParams:{unavailable:'1'}});}};
export function safeReturnUrl(value: string | null): string {
 return value && value.startsWith('/') && !value.startsWith('//') && !value.includes('\\') && !/[\u0000-\u001f]/.test(value) ? value : '/';
}
export const sessionInterceptor: HttpInterceptorFn = (req, next) => {
 const auth = inject(AuthService), router = inject(Router);
 if (!req.url.startsWith('/api/')) return next(req);
 return next(req.clone({ withCredentials: true })).pipe(catchError(error => {
   // A guest's initial session probe is expected to return 401.
   if (error instanceof HttpErrorResponse && error.status === 401 && !req.url.startsWith('/api/auth/') && !req.context.get(SESSION_PROBE)) {
     auth.clear(); void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
   }
   return throwError(() => error);
 }));
};
