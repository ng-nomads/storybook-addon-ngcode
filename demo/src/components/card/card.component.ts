import {
  ChangeDetectionStrategy,
  Component,
  contentChild,
  Directive,
  EventEmitter,
  input,
  Output,
  signal,
  TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';

/** The context of the footer template: `let-title` and `let-close="close"`. */
export interface CardFooterContext {
  $implicit: string;
  close: () => void;
}

/** Marks the footer template of a card: `<ng-template acmeCardFooter let-title>`. */
@Directive({ selector: 'ng-template[acmeCardFooter]' })
export class CardFooterDirective {
  static ngTemplateContextGuard(_directive: CardFooterDirective, context: unknown): context is CardFooterContext {
    return true;
  }
}

/** Extra header content of a card, such as a subtitle. */
@Component({ selector: 'acme-card-header', template: '<ng-content />' })
export class CardHeaderComponent {}

/** A card with a title. The body is the projected content. */
@Component({
  selector: 'acme-card',
  exportAs: 'acmeCard',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './card.component.html',
  styles: `
    section { font-family: sans-serif; border: 1px solid #ddd; border-radius: 8px; padding: 12px 16px; max-width: 320px; }
    .elevated { box-shadow: 0 4px 12px rgb(0 0 0 / 15%); }
    header { display: flex; gap: 8px; align-items: center; }
    h3 { margin: 0 0 8px; flex: 1; }
  `,
})
export class CardComponent {
  /** The heading of the card. */
  readonly title = input.required<string>();
  /** Adds a shadow when true. */
  readonly elevated = input(false);
  /** Sent when the close button is clicked. An `@Output()` for older code. */
  @Output() readonly closed = new EventEmitter<void>();
  /** The footer template. Its context gives the title and a close function. */
  readonly footer = contentChild(CardFooterDirective, { read: TemplateRef });
  /** True after the card is closed. */
  readonly isClosed = signal(false);

  protected readonly close = (): void => {
    this.isClosed.set(true);
    this.closed.emit();
  };
}
