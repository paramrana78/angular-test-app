import { Injectable, computed, effect, signal } from '@angular/core';
import { Product } from '../models/product.model';

export interface CartItem {
  product: Product;
  qty: number;
}

/**
 * Shopping cart as a signal store. Line items are persisted to localStorage via
 * an effect; totals are derived with computed signals so the UI stays in sync.
 */
@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly storageKey = 'att-cart';
  private readonly _items = signal<CartItem[]>(this.load());

  readonly items = this._items.asReadonly();

  /** Total number of units across all lines. */
  readonly count = computed(() => this._items().reduce((n, i) => n + i.qty, 0));

  /** Number of distinct products. */
  readonly lineCount = computed(() => this._items().length);

  readonly subtotal = computed(() =>
    this._items().reduce((sum, i) => sum + this.unitPrice(i.product) * i.qty, 0),
  );

  constructor() {
    effect(() => {
      localStorage.setItem(this.storageKey, JSON.stringify(this._items()));
    });
  }

  /** Discounted unit price. */
  unitPrice(product: Product): number {
    return product.price * (1 - product.discountPercentage / 100);
  }

  qtyOf(id: number): number {
    return this._items().find((i) => i.product.id === id)?.qty ?? 0;
  }

  has(id: number): boolean {
    return this._items().some((i) => i.product.id === id);
  }

  add(product: Product, qty = 1): void {
    this._items.update((items) => {
      const index = items.findIndex((i) => i.product.id === product.id);
      if (index === -1) {
        return [...items, { product, qty }];
      }
      const next = [...items];
      next[index] = { ...next[index], qty: next[index].qty + qty };
      return next;
    });
  }

  setQty(id: number, qty: number): void {
    if (qty <= 0) {
      this.remove(id);
      return;
    }
    this._items.update((items) =>
      items.map((i) => (i.product.id === id ? { ...i, qty } : i)),
    );
  }

  increment(id: number): void {
    this.setQty(id, this.qtyOf(id) + 1);
  }

  decrement(id: number): void {
    this.setQty(id, this.qtyOf(id) - 1);
  }

  remove(id: number): void {
    this._items.update((items) => items.filter((i) => i.product.id !== id));
  }

  clear(): void {
    this._items.set([]);
  }

  private load(): CartItem[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  }
}
