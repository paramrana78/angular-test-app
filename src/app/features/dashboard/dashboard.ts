import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { DecimalPipe, CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { ProductService } from '../../core/services/product.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { Product } from '../../core/models/product.model';
import { Spinner } from '../../shared/components/spinner/spinner';
import { StarRating } from '../../shared/components/star-rating/star-rating';

interface CategoryStat {
  category: string;
  count: number;
  share: number;
}

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, DecimalPipe, CurrencyPipe, Spinner, StarRating],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard {
  private readonly productService = inject(ProductService);
  readonly favorites = inject(FavoritesService);

  /** Observable → signal; `null` marks a load error, `undefined` marks loading. */
  private readonly response = toSignal(
    this.productService.getAll().pipe(catchError(() => of(null))),
    { initialValue: undefined },
  );

  readonly loading = computed(() => this.response() === undefined);
  readonly error = computed(() => this.response() === null);
  readonly products = computed<Product[]>(() => this.response()?.products ?? []);

  readonly totalProducts = computed(() => this.products().length);

  readonly avgPrice = computed(() => this.mean(this.products().map((p) => p.price)));
  readonly avgRating = computed(() => this.mean(this.products().map((p) => p.rating)));

  readonly inventoryValue = computed(() =>
    this.products().reduce((sum, p) => sum + p.price * p.stock, 0),
  );

  readonly categoryStats = computed<CategoryStat[]>(() => {
    const items = this.products();
    const counts = new Map<string, number>();
    for (const p of items) {
      counts.set(p.category, (counts.get(p.category) ?? 0) + 1);
    }
    const total = items.length || 1;
    return [...counts.entries()]
      .map(([category, count]) => ({ category, count, share: count / total }))
      .sort((a, b) => b.count - a.count);
  });

  readonly topRated = computed(() =>
    [...this.products()].sort((a, b) => b.rating - a.rating).slice(0, 5),
  );

  private mean(values: number[]): number {
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  }
}
