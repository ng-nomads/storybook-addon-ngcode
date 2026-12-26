import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** A card with a title. The body is the projected content. */
@Component({
  selector: 'acme-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section [class.elevated]="elevated()">
      <header>
        <h3>{{ title() }}</h3>
        <button type="button" aria-label="Close" (click)="closed.emit()">x</button>
      </header>
      <ng-content />
    </section>
  `,
  styles: `
    section { font-family: sans-serif; border: 1px solid #ddd; border-radius: 8px; padding: 12px 16px; max-width: 320px; }
    .elevated { box-shadow: 0 4px 12px rgb(0 0 0 / 15%); }
    header { display: flex; justify-content: space-between; align-items: center; }
    h3 { margin: 0 0 8px; }
  `,
})
export class CardComponent {
  /** The heading of the card. */
  readonly title = input.required<string>();
  /** Adds a shadow when true. */
  readonly elevated = input(false);
  /** Sent when the close button is clicked. */
  readonly closed = output<void>();
}
