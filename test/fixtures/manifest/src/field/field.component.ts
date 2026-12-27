import { Component, Directive, input, Input, output } from '@angular/core';

/** The shared inputs of all fields. */
@Directive()
export abstract class BaseField {
  /** The label above the field. */
  readonly label = input('');
  @Input() hint = 'Optional';
  readonly changed = output<string>();
}

/** A text field that extends the base field. */
@Component({ selector: 'acme-field', template: '<label>{{ label() }}</label>' })
export class FieldComponent extends BaseField {
  readonly value = input(0);
  readonly blurred = output<void>();
}
