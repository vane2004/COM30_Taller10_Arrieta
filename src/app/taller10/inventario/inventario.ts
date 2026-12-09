import { Component, computed, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { OrigenApi } from '../origen-api';

interface Producto {
  id: number;
  title: string;
  price: number;
  stock: number;
}

interface RespuestaInventario {
  products: Producto[];
  total: number;
}

@Component({
  selector: 'app-taller10-inventario',
  imports: [CurrencyPipe],
  template: `
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h3 class="text-lg font-bold">Productos de la categoría groceries</h3>
      <button type="button" class="boton" (click)="inventario.reload()">Recargar</button>
    </div>

    @if (inventario.isLoading()) {
      <p class="estado cargando">Cargando el inventario…</p>
    } @else if (inventario.error()) {
      <p class="estado error">No se pudo leer el inventario (status {{ status() }}).</p>
    } @else if (inventario.hasValue()) {
      <p class="mt-2 text-sm text-slate-600">
        {{ total() }} productos · Reponer: <strong>{{ reponer().length }}</strong>
      </p>
      <div class="mt-3 overflow-x-auto rounded-lg border bg-white">
        <table class="w-full text-left text-sm">
          <thead class="bg-slate-50 text-slate-600">
            <tr>
              <th class="px-3 py-2">Producto</th>
              <th class="px-3 py-2">Precio</th>
              <th class="px-3 py-2">Stock</th>
              <th class="px-3 py-2"></th>
            </tr>
          </thead>
          <tbody class="divide-y">
            @for (p of productos(); track p.id) {
              <tr>
                <td class="px-3 py-2">{{ p.title }}</td>
                <td class="px-3 py-2">{{ p.price | currency: 'USD' : 'symbol-narrow' : '1.2-2' }}</td>
                <td class="px-3 py-2">{{ p.stock }}</td>
                <td class="px-3 py-2">
                  @if (p.stock < 10) {
                    <span class="marca">Reponer</span>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: `
    .boton { border: 1px solid #cbd5e1; border-radius: .5rem; padding: .25rem .7rem; font-size: .85rem; background: #fff; }
    .estado { margin-top: .75rem; border-radius: .5rem; padding: .6rem .8rem; font-size: .9rem; }
    .cargando { background: #eff6ff; color: #1e3a8a; }
    .error { background: #fef2f2; color: #991b1b; }
    .marca { border-radius: 9999px; background: #fef3c7; color: #92400e; padding: .1rem .6rem; font-size: .75rem; font-weight: 600; }
  `,
})
export class Inventario {
  private readonly origen = inject(OrigenApi);

  readonly inventario = httpResource<RespuestaInventario>(
    () => `${this.origen.base()}/auth/products/category/groceries?limit=0&select=title,price,stock`,
  );

  readonly productos = computed(() => (this.inventario.hasValue() ? this.inventario.value().products : []));
  readonly total = computed(() => this.productos().length);
  readonly reponer = computed(() => this.productos().filter((p) => p.stock < 10));
  readonly status = computed(() => (this.inventario.error() as { status?: number } | undefined)?.status ?? '—');
}
