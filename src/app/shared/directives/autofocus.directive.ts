import {
  AfterViewInit,
  Directive,
  ElementRef,
  booleanAttribute,
  inject,
  input,
} from '@angular/core';

/** Focuses the host element after view init. Usage: <input appAutofocus> */
@Directive({ selector: '[appAutofocus]' })
export class AutofocusDirective implements AfterViewInit {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);

  /** Set [appAutofocus]="false" to skip focusing conditionally. */
  readonly enabled = input(true, { alias: 'appAutofocus', transform: booleanAttribute });

  ngAfterViewInit(): void {
    if (this.enabled() !== false) {
      queueMicrotask(() => this.el.nativeElement.focus());
    }
  }
}
