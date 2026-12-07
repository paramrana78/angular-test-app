import { Injectable, computed, effect, signal } from '@angular/core';

/**
 * Favorite product ids, held in a signal and persisted to localStorage via an
 * effect. Exposed read-only so only this service can mutate the set.
 */
@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly storageKey = 'att-favorites';
  private readonly _ids = signal<ReadonlySet<number>>(this.load());

  readonly ids = this._ids.asReadonly();
  readonly count = computed(() => this._ids().size);

  constructor() {
    effect(() => {
      localStorage.setItem(this.storageKey, JSON.stringify([...this._ids()]));
    });
  }

  isFavorite(id: number): boolean {
    return this._ids().has(id);
  }

  toggle(id: number): void {
    this._ids.update((current) => {
      const next = new Set(current);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  private load(): ReadonlySet<number> {
    try {
      const raw = localStorage.getItem(this.storageKey);
      return new Set<number>(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set<number>();
    }
  }
}
