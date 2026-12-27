import { Component } from '@angular/core';

const SELECTOR = 'acme-' + 'broken';

/** The selector is not a literal, so the manifest cannot read it. */
@Component({
  selector: SELECTOR,
  template: '',
})
export class BrokenComponent {}
