import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <section class="not-found">
      <p class="code">404</p>
      <h1>Page not found</h1>
      <p class="muted">The page you’re looking for doesn’t exist or was moved.</p>
      <a routerLink="/dashboard" class="btn btn-primary">Back to dashboard</a>
    </section>
  `,
  styles: [
    `
      .not-found {
        text-align: center;
        padding: 80px 16px;
      }
      .code {
        font-size: 5rem;
        font-weight: 800;
        margin: 0;
        color: var(--accent);
        letter-spacing: -2px;
      }
      h1 {
        margin: 8px 0;
      }
      .muted {
        color: var(--text-muted);
        margin-bottom: 24px;
      }
    `,
  ],
})
export class NotFound {}
