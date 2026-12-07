import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { catchError, debounceTime, of } from 'rxjs';
import { Product, SortDir, SortKey } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import { AutofocusDirective } from '../../../shared/directives/autofocus.directive';
import { Spinner } from '../../../shared/components/spinner/spinner';
import { ProductCard } from '../../../shared/components/product-card/product-card';

@Component({
  selector: 'app-product-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, FormsModule, AutofocusDirective, Spinner, ProductCard],
  templateUrl: './product-list.html',
  styleUrl: './product-list.scss',
})
export class ProductList {
  private readonly productService = inject(ProductService);
  readonly favorites = inject(FavoritesService);

  private readonly response = toSignal(
    this.productService.getAll().pipe(catchError(() => of(null))),
    { initialValue: undefined },
  );

  readonly loading = computed(() => this.response() === undefined);
  readonly error = computed(() => this.response() === null);
  private readonly all = computed<Product[]>(() => this.response()?.products ?? []);

  // --- filter / sort / paging state as signals ---
  readonly searchInput = signal('');
  /** Debounced copy of the raw input used for filtering + highlighting. */
  readonly search = toSignal(toObservable(this.searchInput).pipe(debounceTime(200)), {
    initialValue: '',
  });
  readonly category = signal('all');
  readonly sortKey = signal<SortKey>('rating');
  readonly sortDir = signal<SortDir>('desc');
  readonly onlyFavorites = signal(false);
  readonly page = signal(1);
  readonly pageSize = 8;

  readonly categories = computed(() => {
    const set = new Set(this.all().map((p) => p.category));
    return ['all', ...[...set].sort()];
  });

  readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const cat = this.category();
    const favsOnly = this.onlyFavorites();
    const favIds = this.favorites.ids();

    return this.all().filter((p) => {
      if (cat !== 'all' && p.category !== cat) return false;
      if (favsOnly && !favIds.has(p.id)) return false;
      if (!term) return true;
      return (
        p.title.toLowerCase().includes(term) ||
        p.brand?.toLowerCase().includes(term) ||
        p.category.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
      );
    });
  });

  readonly sorted = computed(() => {
    const key = this.sortKey();
    const dir = this.sortDir() === 'asc' ? 1 : -1;
    return [...this.filtered()].sort((a, b) => {
      const av = a[key];
      const bv = b[key];
      if (typeof av === 'string' && typeof bv === 'string') {
        return av.localeCompare(bv) * dir;
      }
      return ((av as number) - (bv as number)) * dir;
    });
  });

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.sorted().length / this.pageSize)));
  readonly currentPage = computed(() => Math.min(this.page(), this.totalPages()));

  readonly pageItems = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize;
    return this.sorted().slice(start, start + this.pageSize);
  });

  readonly resultCount = computed(() => this.sorted().length);

  onSearch(value: string): void {
    this.searchInput.set(value);
    this.page.set(1);
  }

  setCategory(value: string): void {
    this.category.set(value);
    this.page.set(1);
  }

  setSort(value: string): void {
    this.sortKey.set(value as SortKey);
    this.page.set(1);
  }

  toggleDir(): void {
    this.sortDir.update((d) => (d === 'asc' ? 'desc' : 'asc'));
  }

  toggleFavoritesFilter(): void {
    this.onlyFavorites.update((v) => !v);
    this.page.set(1);
  }

  nextPage(): void {
    this.page.set(Math.min(this.currentPage() + 1, this.totalPages()));
  }

  prevPage(): void {
    this.page.set(Math.max(this.currentPage() - 1, 1));
  }
}
