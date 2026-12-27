/** A small stand-in for the Storybook and addon types that the fixture stories import. */
declare module '@storybook/angular-vite' {
  interface Annotations {
    args?: Record<string, unknown>;
    parameters?: Record<string, unknown>;
    render?: (args: any) => unknown;
    [key: string]: unknown;
  }
  export type Meta<T = unknown> = Annotations & { component?: unknown; __type?: T };
  export type StoryObj<T = unknown> = Annotations & { __type?: T };
  interface PreviewObject {
    meta(input: Annotations): { story(input?: Annotations): unknown };
  }
  export function definePreview(config: object): PreviewObject;
}

declare module 'storybook/test' {
  export function fn(): (...args: unknown[]) => void;
}

declare module '@ng-nomads/storybook-addon-ngcode' {
  const ngcode: (options?: { manifest?: unknown }) => unknown;
  export default ngcode;
}
