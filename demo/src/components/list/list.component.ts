import {
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  Directive,
  Input,
  input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  signal,
  TemplateRef,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

/** One item of the list. */
export interface ListItem {
  id: string;
  label: string;
}

/** The context of the item template: `let-item`, `let-index="index"`, `let-selected="selected"`. */
export interface ListItemContext {
  $implicit: ListItem;
  index: number;
  selected: boolean;
}

/** Marks the template of one item: `<ng-template acmeListItem let-item>`. */
@Directive({ selector: 'ng-template[acmeListItem]' })
export class ListItemDirective {
  static ngTemplateContextGuard(_directive: ListItemDirective, context: unknown): context is ListItemContext {
    return true;
  }
}

/** A list of items with one selected item. */
@Component({
  selector: 'acme-list',
  exportAs: 'acmeList',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './list.component.html',
  styles: `
    ul { font-family: sans-serif; list-style: none; padding: 0; max-width: 240px; max-height: 160px; overflow: auto; }
    li { padding: 6px 8px; cursor: pointer; border-radius: 4px; }
    .selected { background: #ffedd5; }
  `,
})
export class ListComponent {
  /** The items to show. */
  readonly items = input.required<ListItem[]>();
  /** The id of the selected item. Two-way binding: `[(selectedId)]`. */
  readonly selectedId = model<string | null>(null);
  /** The most items to show. Written `limit` in templates. */
  readonly maxItems = input(5, { alias: 'limit', transform: numberAttribute });
  /** The text when there are no items. An `@Input()` for older code. */
  @Input() emptyText = 'No items';
  /** Sent when an item is clicked. */
  readonly itemClick = output<ListItem>();
  private readonly scroll$ = new Subject<number>();
  /** Sent with the scroll position. Made from an observable. */
  readonly scrolled = outputFromObservable(this.scroll$);
  /** The template of one item. */
  readonly itemTemplate = contentChild(ListItemDirective, { read: TemplateRef });
  /** The number of items. */
  readonly count = computed(() => this.items().length);
  /** The items that are shown. */
  readonly visibleItems = computed(() => this.items().slice(0, this.maxItems()));
  /** The highlighted item. It follows the selected item. */
  readonly highlightedId = linkedSignal(() => this.selectedId());
  /** True when all items are shown. */
  readonly expanded = signal(false);
  protected readonly hoverId = signal<string | null>(null);

  protected select(item: ListItem): void {
    this.selectedId.set(item.id);
    this.itemClick.emit(item);
  }

  protected scroll(event: Event): void {
    this.scroll$.next((event.target as HTMLElement).scrollTop);
  }
}
