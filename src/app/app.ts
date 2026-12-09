import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <div class="min-h-screen bg-slate-50 text-slate-900">
      <header class="border-b-4 border-amber-400 bg-slate-900 text-white">
        <div class="mx-auto max-w-5xl px-6 py-5">
          <p class="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-400">
            COM30 · Programación con Frameworks para Web
          </p>
          <h1 class="mt-1 text-2xl font-bold">Taller 10 · Inventario con acceso restringido</h1>
        </div>
      </header>
      <main class="mx-auto max-w-5xl px-6 py-8">
        <router-outlet />
      </main>
    </div>
  `,
})
export class App {}
