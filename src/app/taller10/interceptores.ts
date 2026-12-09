import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { OrigenApi } from './origen-api';
import { SesionT10Service } from './sesion.service';

const esProtegida = (url: string, base: string) => {
  if (!url.startsWith(base)) return false;
  const ruta = url.slice(base.length);
  return ruta.startsWith('/auth/') && !ruta.startsWith('/auth/login');
};

export const tokenT10Interceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(SesionT10Service).token();
  const base = inject(OrigenApi).base();
  if (!token || req.headers.has('Authorization') || !esProtegida(req.url, base)) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
};

export const noAutorizadoT10Interceptor: HttpInterceptorFn = (req, next) => {
  const sesion = inject(SesionT10Service);
  const router = inject(Router);
  const token = sesion.token();
  if (!token || req.headers.get('Authorization') !== `Bearer ${token}`) return next(req);
  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401) {
        const volver = router.url.startsWith('/taller10/ingreso') ? '/taller10/inventario' : router.url;
        sesion.cerrar();
        router.navigate(['/taller10/ingreso'], {
          queryParams: { volver, motivo: err.error?.message ?? 'No autorizado' },
        });
      }
      return throwError(() => err);
    }),
  );
};
