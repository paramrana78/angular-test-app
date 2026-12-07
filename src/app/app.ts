import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { FavoritesService } from './core/services/favorites.service';
import { LoadingService } from './core/services/loading.service';
import { CartService } from './core/services/cart.service';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly theme = inject(ThemeService);
  readonly favorites = inject(FavoritesService);
  readonly cart = inject(CartService);
  readonly auth = inject(AuthService);
  readonly isLoading = inject(LoadingService).loading;
}
