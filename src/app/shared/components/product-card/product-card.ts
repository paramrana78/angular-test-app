import { Dialog } from '@angular/cdk/dialog';
import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/models/product.model';
import { FavoritesService } from '../../../core/services/favorites.service';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../toast/toast';
import { QuickView } from '../quick-view/quick-view';
import { TruncatePipe } from '../../pipes/truncate.pipe';
import { HighlightPipe } from '../../pipes/highlight.pipe';
import { StarRating } from '../star-rating/star-rating';

/** Reusable product card shared by the catalogue list and the wishlist. */
@Component({
  selector: 'app-product-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CurrencyPipe, DecimalPipe, TruncatePipe, HighlightPipe, StarRating],
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  readonly product = input.required<Product>();
  /** Optional search term to highlight within the title. */
  readonly highlightTerm = input('');

  readonly favorites = inject(FavoritesService);
  readonly cart = inject(CartService);
  private readonly dialog = inject(Dialog);
  private readonly toast = inject(ToastService);

  addToCart(product: Product): void {
    this.cart.add(product);
    this.toast.success(`Added “${product.title}” to cart`);
  }

  quickView(product: Product): void {
    this.dialog.open(QuickView, { data: product });
  }
}
