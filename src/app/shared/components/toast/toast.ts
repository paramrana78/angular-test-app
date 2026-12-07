import { Overlay, OverlayRef } from '@angular/cdk/overlay';
import { ComponentPortal } from '@angular/cdk/portal';
import { ChangeDetectionStrategy, Component, Injectable, inject, signal } from '@angular/core';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: number;
  message: string;
  type: ToastType;
}

/**
 * Toast notifications rendered through a single CDK Overlay. The service owns
 * the toast list (signal) and lazily attaches the container the first time a
 * toast is shown; the container renders from the same signal.
 */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly overlay = inject(Overlay);
  private overlayRef?: OverlayRef;
  private seq = 0;

  private readonly _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  show(message: string, type: ToastType = 'info', duration = 3000): void {
    this.ensureOverlay();
    const id = ++this.seq;
    this._toasts.update((list) => [...list, { id, message, type }]);
    setTimeout(() => this.dismiss(id), duration);
  }

  success(message: string): void {
    this.show(message, 'success');
  }

  error(message: string): void {
    this.show(message, 'error');
  }

  info(message: string): void {
    this.show(message, 'info');
  }

  dismiss(id: number): void {
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private ensureOverlay(): void {
    if (this.overlayRef) {
      return;
    }
    const positionStrategy = this.overlay.position().global().bottom('20px').right('20px');
    this.overlayRef = this.overlay.create({ positionStrategy, hasBackdrop: false });
    this.overlayRef.attach(new ComponentPortal(ToastContainer));
  }
}

@Component({
  selector: 'app-toast-container',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (t of toast.toasts(); track t.id) {
      <div class="toast" [class]="t.type" (click)="toast.dismiss(t.id)" role="status">
        <span class="icon">{{ icon(t.type) }}</span>
        <span class="msg">{{ t.message }}</span>
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        gap: 10px;
        pointer-events: none;
      }
      .toast {
        pointer-events: auto;
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 240px;
        max-width: 340px;
        padding: 12px 14px;
        border-radius: 12px;
        background: var(--surface);
        color: var(--text);
        border: 1px solid var(--border);
        border-left: 4px solid var(--accent);
        box-shadow: var(--shadow-lg);
        cursor: pointer;
        font-size: 0.9rem;
        animation: toast-in 0.22s ease;
      }
      .toast.success {
        border-left-color: var(--success);
      }
      .toast.error {
        border-left-color: var(--danger);
      }
      .icon {
        font-size: 1rem;
      }
      @keyframes toast-in {
        from {
          opacity: 0;
          transform: translateX(16px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
    `,
  ],
})
export class ToastContainer {
  readonly toast = inject(ToastService);

  icon(type: ToastType): string {
    return type === 'success' ? '✅' : type === 'error' ? '⚠️' : 'ℹ️';
  }
}
