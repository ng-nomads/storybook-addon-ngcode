import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  Input,
  input,
  model,
  output,
} from '@angular/core';

/** A button with a label, two variants and a click output. */
@Component({
  selector: 'acme-button',
  exportAs: 'acmeButton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button type="button" [class]="classes()" [disabled]="disabled()" [attr.aria-pressed]="pressed()" (click)="press($event)">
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
  /** True while the button is pressed. Two-way binding: `[(pressed)]`. */
  readonly pressed = model(false);
  /** The size of the button. An `@Input()` for older code. */
  @Input() size: 'small' | 'large' = 'large';
  /** Sent on each click. */
  readonly clicked = output<MouseEvent>();
  /** The CSS classes. A parent can read them through `#ref="acmeButton"`. */
  readonly classes = computed(() => `${this.kind()} ${this.size}`);

  protected press(event: MouseEvent): void {
    this.pressed.update((value) => !value);
    this.clicked.emit(event);
  }
}
