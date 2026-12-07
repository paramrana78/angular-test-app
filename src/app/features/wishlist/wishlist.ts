import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { catchError, of } from 'rxjs';
import { Product } from '../../core/models/product.model';
import { ProductService } from '../../core/services/product.service';
import { FavoritesService } from '../../core/services/favorites.service';
import { ProductCard } from '../../shared/components/product-card/product-card';
import { Spinner } from '../../shared/components/spinner/spinner';

@Component({
  selector: 'app-wishlist',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ProductCard, Spinner],
  templateUrl: './wishlist.html',
  styleUrl: './wishlist.scss',
})
export class Wishlist {
  private readonly productService = inject(ProductService);
  readonly favorites = inject(FavoritesService);

  private readonly response = toSignal(
    this.productService.getAll().pipe(catchError(() => of(null))),
    { initialValue: undefined },
  );

  readonly loading = computed(() => this.response() === undefined);
  readonly error = computed(() => this.response() === null);
  private readonly all = computed<Product[]>(() => this.response()?.products ?? []);

  /** Only the products whose id is in the favorites set. */
  readonly items = computed(() => {
    const ids = this.favorites.ids();
    return this.all().filter((p) => ids.has(p.id));
  });
}
