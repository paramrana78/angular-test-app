import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../shared/components/toast/toast';

@Component({
  selector: 'app-cart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
})
export class Cart {
  readonly cart = inject(CartService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  // Flat shipping over a free-shipping threshold — demonstrates derived state.
  private readonly freeShippingAt = 50;
  readonly shipping = computed(() => {
    const sub = this.cart.subtotal();
    return sub === 0 || sub >= this.freeShippingAt ? 0 : 4.99;
  });
  readonly total = computed(() => this.cart.subtotal() + this.shipping());
  readonly amountToFreeShipping = computed(() =>
    Math.max(0, this.freeShippingAt - this.cart.subtotal()),
  );

  readonly placedOrder = signal(false);

  lineTotal(price: number, qty: number): number {
    return price * qty;
  }

  checkout(): void {
    if (!this.auth.isLoggedIn()) {
      this.toast.info('Please sign in to complete checkout.');
      this.router.navigate(['/login'], { queryParams: { returnUrl: '/cart' } });
      return;
    }
    this.placedOrder.set(true);
    this.cart.clear();
    this.toast.success('Order placed — thank you!');
  }
}
