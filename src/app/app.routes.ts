import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'taller10', pathMatch: 'full' },
  { path: 'taller10', loadChildren: () => import('./taller10/taller10.routes').then((m) => m.TALLER10_ROUTES) },
  { path: '**', redirectTo: 'taller10' },
];
