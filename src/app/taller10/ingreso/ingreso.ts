import { Component, inject, input, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { SesionT10Service } from '../sesion.service';

@Component({
  selector: 'app-taller10-ingreso',
  imports: [ReactiveFormsModule],
  template: `
    <h3 class="text-lg font-bold">Ingreso</h3>
    @if (motivo()) {
      <p class="estado aviso">La sesión se cerró: {{ motivo() }}</p>
    } @else if (volver()) {
      <p class="estado aviso">La ruta {{ volver() }} exige iniciar sesión.</p>
    }

    <form [formGroup]="formulario" (ngSubmit)="enviar()" class="mt-3 grid max-w-sm gap-3">
      <label class="campo">Usuario
        <input formControlName="username" autocomplete="username" />
      </label>
      @if (formulario.controls.username.touched && formulario.controls.username.hasError('required')) {
        <span class="falla">El usuario es obligatorio.</span>
      }
      <label class="campo">Clave
        <input type="password" formControlName="password" autocomplete="current-password" />
      </label>
      @if (formulario.controls.password.touched && formulario.controls.password.invalid) {
        <span class="falla">La clave es obligatoria y tiene al menos 6 caracteres.</span>
      }
      <button type="submit" class="boton" [disabled]="formulario.invalid || enviando()">
        {{ enviando() ? 'Validando…' : 'Entrar' }}
      </button>
      @if (error()) {
        <p class="estado error">{{ error() }}</p>
      }
    </form>
  `,
  styles: `
    .campo { display: grid; gap: .25rem; font-size: .85rem; font-weight: 600; color: #334155; }
    .campo input { border: 1px solid #cbd5e1; border-radius: .5rem; padding: .4rem .6rem; font-weight: 400; }
    .falla { font-size: .8rem; color: #b91c1c; margin-top: -.5rem; }
    .boton { border-radius: .5rem; background: #1e3a8a; color: #fff; padding: .5rem; font-weight: 600; }
    .boton:disabled { opacity: .4; }
    .estado { margin-top: .75rem; border-radius: .5rem; padding: .6rem .8rem; font-size: .9rem; }
    .aviso { background: #fffbeb; color: #92400e; }
    .error { background: #fef2f2; color: #991b1b; }
  `,
})
export class Ingreso {
  private readonly sesion = inject(SesionT10Service);
  private readonly router = inject(Router);

  readonly volver = input<string>();
  readonly motivo = input<string>();

  readonly enviando = signal(false);
  readonly error = signal('');

  readonly formulario = inject(FormBuilder).nonNullable.group({
    username: ['', Validators.required],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  enviar(): void {
    if (this.formulario.invalid) return;
    const { username, password } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.error.set('');
    this.sesion.iniciar(username, password).subscribe({
      next: () => {
        const destino = this.volver();
        this.router.navigateByUrl(destino && destino.startsWith('/') ? destino : '/taller10/inventario');
      },
      error: (e: HttpErrorResponse) => {
        this.enviando.set(false);
        this.error.set(e.status === 0 ? 'No hay conexión con el servidor.' : (e.error?.message ?? `Error ${e.status}`));
      },
    });
  }
}
