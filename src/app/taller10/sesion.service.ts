import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { OrigenApi } from './origen-api';

export interface UsuarioT10 {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image: string;
}

export interface SesionT10 extends UsuarioT10 {
  accessToken: string;
  refreshToken: string;
}

const CLAVE = 'taller10-sesion';
const MINUTOS = 30;

function leer(): SesionT10 | null {
  try {
    const v = typeof localStorage !== 'undefined' ? localStorage.getItem(CLAVE) : null;
    return v ? (JSON.parse(v) as SesionT10) : null;
  } catch {
    return null;
  }
}

@Injectable({ providedIn: 'root' })
export class SesionT10Service {
  private readonly http = inject(HttpClient);
  private readonly origen = inject(OrigenApi);
  private readonly datos = signal<SesionT10 | null>(leer());

  readonly usuario = computed<UsuarioT10 | null>(() => this.datos());
  readonly token = computed(() => this.datos()?.accessToken ?? null);
  readonly estaAutenticado = computed(() => this.token() !== null);

  iniciar(username: string, password: string): Observable<SesionT10> {
    return this.http
      .post<SesionT10>(`${this.origen.base()}/auth/login`, { username, password, expiresInMins: MINUTOS })
      .pipe(tap((r) => this.guardar(r)));
  }

  cerrar(): void {
    this.guardar(null);
  }

  private guardar(r: SesionT10 | null): void {
    this.datos.set(r);
    try {
      if (r) localStorage.setItem(CLAVE, JSON.stringify(r));
      else localStorage.removeItem(CLAVE);
    } catch {
      return;
    }
  }
}
