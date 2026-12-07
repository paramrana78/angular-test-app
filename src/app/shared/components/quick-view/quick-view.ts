import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Product } from '../../../core/models/product.model';
import { CartService } from '../../../core/services/cart.service';
import { FavoritesService } from '../../../core/services/favorites.service';
import { ToastService } from '../toast/toast';
import { StarRating } from '../star-rating/star-rating';

@Component({
  selector: 'app-quick-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CurrencyPipe, StarRating],
  template: `
    <div class="qv">
      <button class="close" type="button" (click)="close()" aria-label="Close">✕</button>
      <img class="qv-img" [src]="product.thumbnail" [alt]="product.title" />
      <div class="qv-body">
        <span class="category">{{ product.category }}</span>
        <h2>{{ product.title }}</h2>
        <app-star-rating [rating]="product.rating" />
        <p class="desc">{{ product.description }}</p>
        <div class="price">
          <span class="now">{{ net() | currency: 'USD' }}</span>
          @if (product.discountPercentage > 0) {
            <span class="was">{{ product.price | currency: 'USD' }}</span>
          }
        </div>
        <div class="qv-actions">
          <button class="btn btn-primary" type="button" (click)="addToCart()">Add to cart</button>
          <button
            class="btn"
            type="button"
            [class.on]="favorites.isFavorite(product.id)"
            (click)="favorites.toggle(product.id)"
          >
            {{ favorites.isFavorite(product.id) ? '♥ Saved' : '♡ Save' }}
          </button>
          <button class="btn link" type="button" (click)="viewDetails()">Full details →</button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        width: min(460px, 92vw);
        background: var(--surface);
        color: var(--text);
        border-radius: 16px;
        overflow: hidden;
        box-shadow: var(--shadow-lg);
        animation: qv-in 0.2s ease;
      }
      .qv {
        position: relative;
      }
      .close {
        position: absolute;
        top: 10px;
        right: 10px;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        border: none;
        background: rgba(0, 0, 0, 0.45);
        color: #fff;
        cursor: pointer;
        z-index: 2;
      }
      .qv-img {
        width: 100%;
        height: 220px;
        object-fit: cover;
        background: var(--surface-2);
      }
      .qv-body {
        padding: 18px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .category {
        text-transform: uppercase;
        letter-spacing: 0.06em;
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--accent);
      }
      h2 {
        margin: 0;
        font-size: 1.25rem;
      }
      .desc {
        margin: 4px 0;
        color: var(--text-muted);
        font-size: 0.9rem;
        max-height: 4.6em;
        overflow: hidden;
      }
      .price {
        display: flex;
        align-items: baseline;
        gap: 10px;
      }
      .now {
        font-size: 1.5rem;
        font-weight: 800;
      }
      .was {
        text-decoration: line-through;
        color: var(--text-muted);
      }
      .qv-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 10px;
      }
      .btn.on {
        color: var(--danger);
        border-color: var(--danger);
      }
      .btn.link {
        border-color: transparent;
        background: none;
        color: var(--accent);
      }
      @keyframes qv-in {
        from {
          opacity: 0;
          transform: scale(0.96);
        }
        to {
          opacity: 1;
          transform: scale(1);
        }
      }
    `,
  ],
})
export class QuickView {
  readonly product = inject<Product>(DIALOG_DATA);
  private readonly dialogRef = inject<DialogRef<void>>(DialogRef);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);
  readonly cart = inject(CartService);
  readonly favorites = inject(FavoritesService);

  net(): number {
    return this.product.price * (1 - this.product.discountPercentage / 100);
  }

  addToCart(): void {
    this.cart.add(this.product);
    this.toast.success(`Added “${this.product.title}” to cart`);
  }

  viewDetails(): void {
    this.dialogRef.close();
    this.router.navigate(['/products', this.product.id]);
  }

  close(): void {
    this.dialogRef.close();
  }
}
