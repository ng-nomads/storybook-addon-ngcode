import {
  booleanAttribute,
  Component,
  computed,
  contentChild,
  contentChildren,
  ContentChild,
  ContentChildren,
  Directive,
  EventEmitter,
  input,
  Input,
  linkedSignal,
  model,
  numberAttribute,
  output,
  Output,
  QueryList,
  signal,
  TemplateRef,
} from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { Subject } from 'rxjs';

/** One row of the table. */
export interface Row {
  id: number;
  name: string;
}

/** The context of the row template: `let-row` and `let-index="index"`. */
export interface RowContext {
  $implicit: Row;
  index: number;
}

/** Marks the template of one row: `<ng-template acmeRow let-row>`. */
@Directive({ selector: 'ng-template[acmeRow]' })
export class RowTemplateDirective {
  static ngTemplateContextGuard(_dir: RowTemplateDirective, ctx: unknown): ctx is RowContext {
    return true;
  }
}

/** One column: `<acme-column key="name" />`. */
@Directive({ selector: 'acme-column' })
export class ColumnDirective {
  readonly key = input('');
}

/**
 * A table of rows with paging.
 *
 * @deprecated Use the grid component.
 */
@Component({
  selector: 'acme-data-table, table[acmeTable]',
  exportAs: 'acmeDataTable, dataTable',
  inputs: ['density'],
  outputs: ['refreshed'],
  templateUrl: './data-table.component.html',
})
export class DataTableComponent {
  /** The rows to show. */
  readonly rows = input.required<Row[]>();
  /** The page size. Written `size` in templates. */
  readonly pageSize = input(10, { alias: 'size', transform: numberAttribute });
  /** The current page, two-way: `[(page)]`. */
  readonly page = model(1);
  /** The selected row. */
  readonly selected = model.required<Row | null>();
  /** The caption. */
  @Input('caption') title = 'Rows';
  /**
   * Adds stripes.
   *
   * @deprecated Use CSS.
   */
  @Input({ transform: booleanAttribute }) striped = false;
  /** The empty text. */
  @Input({ required: true }) emptyText!: string;
  density: 'compact' | 'normal' = 'normal';
  readonly sortSubject = new Subject<string>();

  /** Sent when a row is clicked. */
  readonly rowClick = output<Row>();
  /** Sent when the sort key changes. */
  readonly sortChange = outputFromObservable(this.sortSubject);
  /** Sent on each page load. */
  @Output() loaded = new EventEmitter<number>();
  /** Sent on delete. */
  @Output('removed') remove = new EventEmitter<Row>();
  refreshed = new EventEmitter<void>();

  /** The template of one row. */
  readonly rowTemplate = contentChild.required(RowTemplateDirective, { read: TemplateRef });
  /** The template shown when there are no rows. */
  readonly emptyTemplate = contentChild<TemplateRef<{ $implicit: string }>>('empty');
  /** The columns. */
  readonly columns = contentChildren(ColumnDirective);
  /** The header template. */
  @ContentChild('header') headerTemplate?: TemplateRef<{ $implicit: number; total: number }>;
  /** All footers. */
  @ContentChildren('footer') footers!: QueryList<TemplateRef<unknown>>;

  /** The number of rows. */
  readonly count = computed(() => this.rows().length);
  /** True when the table is open. */
  readonly expanded = signal(false);
  /** The page shown, reset when the rows change. */
  readonly shownPage = linkedSignal(() => this.page());
  protected readonly hidden = signal(0);
  private readonly secret = computed(() => 1);
  readonly #inner = signal('x');
}
