import { Injectable, computed, signal } from '@angular/core';

/**
 * Counts in-flight HTTP requests (incremented/decremented by the loading
 * interceptor) and exposes a derived `loading` flag for the global progress bar.
 */
@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly inFlight = signal(0);
  readonly loading = computed(() => this.inFlight() > 0);

  start(): void {
    this.inFlight.update((n) => n + 1);
  }

  stop(): void {
    this.inFlight.update((n) => Math.max(0, n - 1));
  }
}
