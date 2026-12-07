import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Rejects values that are only whitespace (complements Validators.required). */
export function noWhitespace(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (typeof value !== 'string' || value.length === 0) {
    return null;
  }
  return value.trim().length === 0 ? { whitespace: true } : null;
}
