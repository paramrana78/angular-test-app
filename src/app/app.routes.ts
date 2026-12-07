import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

/**
 * Lazy-loaded standalone routes. More specific paths (`new`, `:id/edit`)
 * precede `:id` so they win the match.
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard · Catalogue',
    loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
  },
  {
    path: 'products',
    title: 'Products · Catalogue',
    loadComponent: () =>
      import('./features/products/product-list/product-list').then((m) => m.ProductList),
  },
  {
    path: 'products/new',
    title: 'New product · Catalogue',
    loadComponent: () =>
      import('./features/products/product-form/product-form').then((m) => m.ProductForm),
  },
  {
    path: 'products/:id/edit',
    title: 'Edit product · Catalogue',
    loadComponent: () =>
      import('./features/products/product-form/product-form').then((m) => m.ProductForm),
  },
  {
    path: 'products/:id',
    title: 'Product · Catalogue',
    loadComponent: () =>
      import('./features/products/product-detail/product-detail').then((m) => m.ProductDetail),
  },
  {
    path: 'wishlist',
    title: 'Wishlist · Catalogue',
    loadComponent: () => import('./features/wishlist/wishlist').then((m) => m.Wishlist),
  },
  {
    path: 'cart',
    title: 'Cart · Catalogue',
    loadComponent: () => import('./features/cart/cart').then((m) => m.Cart),
  },
  {
    path: 'login',
    title: 'Sign in · Catalogue',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: 'account',
    title: 'Account · Catalogue',
    canActivate: [authGuard],
    loadComponent: () => import('./features/account/account').then((m) => m.Account),
  },
  {
    path: '**',
    title: 'Not found',
    loadComponent: () => import('./features/not-found/not-found').then((m) => m.NotFound),
  },
];
