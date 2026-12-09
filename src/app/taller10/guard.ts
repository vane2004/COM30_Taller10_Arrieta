import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SesionT10Service } from './sesion.service';

export const sesionT10Guard: CanActivateFn = (_ruta, estado) => {
  if (inject(SesionT10Service).estaAutenticado()) return true;
  return inject(Router).createUrlTree(['/taller10/ingreso'], { queryParams: { volver: estado.url } });
};
