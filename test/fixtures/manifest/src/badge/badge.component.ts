import { Component, input } from '@angular/core';

/** A small badge. */
@Component({
  selector: '[acmeBadge]',
  standalone: false,
  template: `<span>{{ text() }}</span>`,
})
export class BadgeComponent {
  readonly text = input('New');
  readonly tone = input<'info' | 'warn'>();
}
