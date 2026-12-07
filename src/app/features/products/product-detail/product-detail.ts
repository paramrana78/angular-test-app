import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { catchError, map, of, startWith, switchMap } from 'rxjs';
import { Product } from '../../../core/models/product.model';
import { ProductService } from '../../../core/services/product.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../shared/components/toast/toast';
import { StarRating } from '../../../shared/components/star-rating/star-rating';
import { Spinner } from '../../../shared/components/spinner/spinner';

type DetailState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ok'; product: Product };

@Component({
  selector: 'app-product-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CurrencyPipe, StarRating, Spinner],
  templateUrl: './product-detail.html',
  styleUrl: './product-detail.scss',
})
export class ProductDetail {
  private readonly productService = inject(ProductService);
  readonly favorites = inject(FavoritesService);
  readonly cart = inject(CartService);
  private readonly toast = inject(ToastService);

  /** Bound from the `:id` route param via withComponentInputBinding(). */
  readonly id = input.required<string>();

  private readonly state = toSignal(
    toObservable(this.id).pipe(
      switchMap((id) =>
        this.productService.getById(Number(id)).pipe(
          map((product): DetailState => ({ status: 'ok', product })),
          catchError(() => of<DetailState>({ status: 'error' })),
          startWith<DetailState>({ status: 'loading' }),
        ),
      ),
    ),
    { initialValue: { status: 'loading' } as DetailState },
  );

  readonly loading = computed(() => this.state().status === 'loading');
  readonly error = computed(() => this.state().status === 'error');
  readonly product = computed(() => {
    const s = this.state();
    return s.status === 'ok' ? s.product : null;
  });

  readonly activeImage = signal(0);

  readonly discountedPrice = computed(() => {
    const p = this.product();
    return p ? p.price * (1 - p.discountPercentage / 100) : 0;
  });

  selectImage(index: number): void {
    this.activeImage.set(index);
  }

  addToCart(product: Product): void {
    this.cart.add(product);
    this.toast.success(`Added “${product.title}” to cart`);
  }
}
