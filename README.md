# Catalogue — Angular 22 Product Dashboard

A single-page product catalogue built with **Angular 22** to demonstrate modern
Angular patterns: standalone components, signals, zoneless change detection,
lazy routing, reactive forms, HTTP interceptors, and Angular CDK. Data comes
from the public [DummyJSON](https://dummyjson.com) API.

**🔗 Live demo: https://paramrana78.github.io/angular-test-app/**

> Demo login: `emilys` / `emilyspass`

## Features

- **Dashboard** — live catalogue metrics (computed signals) with a deferred, viewport-loaded category breakdown
- **Products** — debounced search with match highlighting, category filter, sort, pagination
- **Product detail** — image gallery, discount pricing, reactive data fetch from the route param
- **Create / edit** — typed reactive form with built-in + custom validation and a live preview
- **Cart** — quantity controls, free-shipping threshold, checkout (auth-gated); persisted to `localStorage`
- **Wishlist** — a dedicated view of saved items; persisted
- **Auth** — real login via DummyJSON, a route guard protecting `/account`, and a bearer-token interceptor
- **UX** — dark/light theme (persisted + OS preference), CDK toast notifications, CDK quick-view dialog, global loading bar

## Tech

| | |
|---|---|
| Framework | Angular 22 (standalone, signals) |
| Change detection | Zoneless (no `zone.js`) |
| UI primitives | `@angular/cdk` (Overlay, Dialog) |
| Styling | SCSS + CSS custom properties (theming) |
| Data | DummyJSON (read-only; writes are echoed) |
| Tests | Vitest |

## Getting started

```bash
npm install
ng serve        # http://localhost:4200
```

**Demo login:** `emilys` / `emilyspass`

### Common commands

```bash
ng build                      # production build → dist/
ng test                       # unit tests (Vitest)
ng generate component <path>  # scaffold a component
```

## Project structure

```
src/app/
  core/                      app-wide singletons (no UI)
    guards/                  authGuard (CanActivateFn)
    interceptors/            loading + auth (functional HttpInterceptorFn)
    models/                  TypeScript interfaces
    services/                auth, cart, favorites, theme, loading, product (signal stores + data access)
  shared/                    reusable UI + helpers
    components/              product-card, star-rating, spinner, toast, quick-view
    directives/              appAutofocus
    pipes/                   truncate, highlight
    validators/              custom form validators
  features/                  one lazy-loaded folder per screen
    dashboard/ products/ cart/ wishlist/ auth/login/ account/ not-found/
  app.ts / app.html / app.scss   application shell
  app.routes.ts                   lazy route table
  app.config.ts                   providers (router, HttpClient + interceptors)
```

## Architecture notes

- **State** lives in signal-based services: a private writable signal + `asReadonly()` +
  `computed` derivations + an `effect` that persists to `localStorage`. There is no external
  state library.
- **Routing** is fully lazy (`loadComponent`). Route params and query params bind directly to
  component inputs via `withComponentInputBinding()`.
- **HTTP** flows through two functional interceptors: one drives the global loading bar, one
  attaches the auth bearer token.
- **Zoneless:** the UI re-renders from signal changes, so always update state through a signal's
  `.set` / `.update` (create new references in `update`).

## Notes

- DummyJSON is read-only — "create product" and "checkout" are realistic demos and are not
  persisted server-side.
- The CDK overlay stylesheet is registered in `angular.json`; changes to `angular.json` require
  restarting `ng serve`.

## Deployment

The app is deployed to **GitHub Pages** at
https://paramrana78.github.io/angular-test-app/ via a GitHub Actions workflow
(`.github/workflows/deploy.yml`). Every push to `main` automatically:

1. installs dependencies and runs a production build with
   `--base-href "/angular-test-app/"` (required for a project Pages site),
2. copies `index.html` to `404.html` so client-side routes and refreshes work
   (GitHub Pages serves `404.html` for unknown paths), and
3. publishes `dist/angular-test-app/browser` to Pages.

To build for Pages locally:

```bash
ng build --configuration production --base-href "/angular-test-app/"
```

## Possible next steps

- Unit + HTTP tests (`TestBed`, `HttpTestingController`)
- Swap DummyJSON for a real backend so writes persist
- NgRx SignalStore for the cart
- Server-side search + CDK virtual scroll
- CI + deploy (GitHub Actions → static host)
