import { booleanAttribute, ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** A button with a label, two variants and a click output. */
@Component({
  selector: 'acme-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" [class]="kind()" [disabled]="disabled()" (click)="clicked.emit($event)">
      {{ label() }}
    </button>
  `,
  styleUrl: './button.component.scss',
})
export class ButtonComponent {
  /** The text on the button. */
  readonly label = input('Button');
  /** Stops clicks when true. */
  readonly disabled = input(false, { transform: booleanAttribute });
  /** The look of the button. Written `variant` in templates. */
  readonly kind = input<'primary' | 'secondary'>('primary', { alias: 'variant' });
  /** Sent on each click. */
  readonly clicked = output<MouseEvent>();
}
