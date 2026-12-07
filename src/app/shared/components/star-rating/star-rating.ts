import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Presentational star rating built from signal inputs. `computed` derives the
 * filled/empty state so the template stays declarative.
 */
@Component({
  selector: 'app-star-rating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="stars" [attr.aria-label]="rating() + ' out of ' + max()">
      @for (filled of stars(); track $index) {
        <span class="star" [class.filled]="filled">★</span>
      }
      @if (showValue()) {
        <span class="value">{{ rating() | number: '1.1-1' }}</span>
      }
    </span>
  `,
  styles: [
    `
      .stars {
        display: inline-flex;
        align-items: center;
        gap: 2px;
      }
      .star {
        color: var(--border-strong);
        font-size: 0.95rem;
        line-height: 1;
      }
      .star.filled {
        color: #f5a524;
      }
      .value {
        margin-left: 6px;
        font-size: 0.8rem;
        color: var(--text-muted);
      }
    `,
  ],
  imports: [DecimalPipe],
})
export class StarRating {
  readonly rating = input.required<number>();
  readonly max = input(5);
  readonly showValue = input(true);

  readonly stars = computed(() => {
    const rounded = Math.round(this.rating());
    return Array.from({ length: this.max() }, (_, i) => i < rounded);
  });
}
