/** Collects the warnings of one manifest run and sends each one to the log once. */
import type { ManifestWarning } from './manifest-types';

export class Warnings {
  readonly list: ManifestWarning[] = [];
  private readonly seen = new Set<string>();

  constructor(private readonly log: (message: string) => void) {}

  /** Adds a warning that names the component, the file and the reason. */
  add(component: string, file: string | undefined, reason: string): void {
    const key = `${component}|${file}|${reason}`;
    if (this.seen.has(key)) return;
    this.seen.add(key);
    this.list.push({ component, ...(file ? { file } : {}), reason });
    this.log(`ngcode manifest: cannot fully read ${component}${file ? ` (${file})` : ''}: ${reason}`);
  }
}
