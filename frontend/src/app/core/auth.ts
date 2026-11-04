import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
export const authGuard: CanActivateFn = async () => {
 const auth = inject(AuthService), router = inject(Router);
 try { return await auth.restore() || router.createUrlTree(['/login']); }
 catch { return router.createUrlTree(['/login'], { queryParams: { unavailable: '1' } }); }
};
export const sessionInterceptor: HttpInterceptorFn = (req, next) => {
 const auth = inject(AuthService), router = inject(Router);
 if (!req.url.startsWith('/api/')) return next(req);
 return next(req.clone({ withCredentials: true })).pipe(catchError(error => {
   if (error instanceof HttpErrorResponse && error.status === 401 && !req.url.startsWith('/api/auth/')) {
     auth.clear(); void router.navigate(['/login']);
   }
   return throwError(() => error);
 }));
};
