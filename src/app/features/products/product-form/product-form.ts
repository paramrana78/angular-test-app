import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toObservable, toSignal, takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { filter, switchMap } from 'rxjs';
import { ProductService } from '../../../core/services/product.service';
import { noWhitespace } from '../../../shared/validators/custom-validators';
import { AutofocusDirective } from '../../../shared/directives/autofocus.directive';

const CATEGORIES = ['beauty', 'fragrances', 'furniture', 'groceries', 'home-decoration'];

@Component({
  selector: 'app-product-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe, AutofocusDirective],
  templateUrl: './product-form.html',
  styleUrl: './product-form.scss',
})
export class ProductForm {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);

  /** Present on /products/:id/edit (bound via withComponentInputBinding). */
  readonly id = input<string>();
  readonly categories = CATEGORIES;

  readonly isEdit = signal(false);
  readonly submitting = signal(false);
  readonly result = signal<string | null>(null);
  readonly failed = signal(false);

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3), noWhitespace]],
    category: ['', Validators.required],
    brand: [''],
    price: [0, [Validators.required, Validators.min(0.01)]],
    discountPercentage: [0, [Validators.min(0), Validators.max(100)]],
    stock: [0, [Validators.required, Validators.min(0)]],
    description: ['', [Validators.maxLength(500)]],
  });

  /** Live form snapshot as a signal for the preview panel. */
  private readonly value = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  readonly netPrice = computed(() => {
    const v = this.value();
    const price = v.price ?? 0;
    const discount = v.discountPercentage ?? 0;
    return price * (1 - discount / 100);
  });

  constructor() {
    // When editing, load the product and patch the form.
    toObservable(this.id)
      .pipe(
        filter((id): id is string => !!id),
        switchMap((id) => this.productService.getById(Number(id))),
        takeUntilDestroyed(),
      )
      .subscribe((product) => {
        this.isEdit.set(true);
        this.form.patchValue(product);
      });
  }

  hasError(control: keyof typeof this.form.controls, error: string): boolean {
    const c = this.form.controls[control];
    return c.touched && c.hasError(error);
  }

  submit(): void {
    this.result.set(null);
    this.failed.set(false);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.productService.create(this.form.getRawValue()).subscribe({
      next: (product) => {
        this.submitting.set(false);
        this.result.set(
          `${this.isEdit() ? 'Updated' : 'Created'} “${product.title}” (id ${product.id}).`,
        );
        if (!this.isEdit()) {
          this.form.reset({ title: '', category: '', brand: '', price: 0, discountPercentage: 0, stock: 0, description: '' });
        }
      },
      error: () => {
        this.submitting.set(false);
        this.failed.set(true);
      },
    });
  }
}
