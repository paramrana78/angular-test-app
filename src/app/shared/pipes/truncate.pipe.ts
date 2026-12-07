import { Pipe, PipeTransform } from '@angular/core';

/** Clamps long text to `limit` characters with a trailing ellipsis. */
@Pipe({ name: 'truncate' })
export class TruncatePipe implements PipeTransform {
  transform(value: string | null | undefined, limit = 80, trail = '…'): string {
    if (!value) {
      return '';
    }
    return value.length > limit ? value.slice(0, limit).trimEnd() + trail : value;
  }
}
