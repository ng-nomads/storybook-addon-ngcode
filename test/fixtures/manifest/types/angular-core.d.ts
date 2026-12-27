/**
 * A small stand-in for the types of `@angular/core`, so the manifest tests run
 * without Angular. The generic shapes are the same as in Angular 21 and 22.
 */
declare module '@angular/core' {
  export interface Signal<T> {
    (): T;
  }
  export interface WritableSignal<T> extends Signal<T> {
    set(value: T): void;
  }
  export interface InputSignalWithTransform<T, TransformT> extends Signal<T> {
    readonly brand?: TransformT;
  }
  export interface InputSignal<T> extends InputSignalWithTransform<T, T> {}
  export interface ModelSignal<T> extends WritableSignal<T> {}
  export interface OutputRef<T> {
    subscribe(callback: (value: T) => void): void;
  }
  export class OutputEmitterRef<T> implements OutputRef<T> {
    emit(value: T): void;
    subscribe(callback: (value: T) => void): void;
  }
  export class EventEmitter<T> {
    emit(value?: T): void;
  }
  export class TemplateRef<C> {
    readonly context?: C;
  }
  export class QueryList<T> {
    readonly first: T;
  }
  type Type<T> = new (...args: any[]) => T;
  type Token<T> = Type<T> | (abstract new (...args: any[]) => T);
  interface InputOptions<T, W> {
    alias?: string;
    transform?: (value: W) => T;
  }
  interface InputFunction {
    <T>(): InputSignal<T | undefined>;
    <T>(initialValue: T, options?: { alias?: string }): InputSignal<T>;
    <T, W>(initialValue: T, options: InputOptions<T, W>): InputSignalWithTransform<T, W>;
    required: {
      <T>(options?: { alias?: string }): InputSignal<T>;
      <T, W>(options: InputOptions<T, W>): InputSignalWithTransform<T, W>;
    };
  }
  export const input: InputFunction;
  interface ModelFunction {
    <T>(): ModelSignal<T | undefined>;
    <T>(initialValue: T, options?: { alias?: string }): ModelSignal<T>;
    required: <T>(options?: { alias?: string }) => ModelSignal<T>;
  }
  export const model: ModelFunction;
  export function output<T = void>(options?: { alias?: string }): OutputEmitterRef<T>;
  export function signal<T>(value: T): WritableSignal<T>;
  export function computed<T>(fn: () => T): Signal<T>;
  export function linkedSignal<T>(fn: () => T): WritableSignal<T>;
  interface ContentChildFunction {
    <T>(locator: Token<T> | string): Signal<T | undefined>;
    <L, R>(locator: Token<L> | string, options: { read: Token<R> }): Signal<R | undefined>;
    required: {
      <T>(locator: Token<T> | string): Signal<T>;
      <L, R>(locator: Token<L> | string, options: { read: Token<R> }): Signal<R>;
    };
  }
  export const contentChild: ContentChildFunction;
  export function contentChildren<T>(locator: Token<T> | string): Signal<ReadonlyArray<T>>;
  export function booleanAttribute(value: unknown): boolean;
  export function numberAttribute(value: unknown, fallback?: number): number;
  export function Component(options: object): ClassDecorator;
  export function Directive(options?: object): ClassDecorator;
  export function Input(options?: string | object): PropertyDecorator;
  export function Output(alias?: string): PropertyDecorator;
  export function ContentChild(locator: unknown, options?: object): PropertyDecorator;
  export function ContentChildren(locator: unknown, options?: object): PropertyDecorator;
}

declare module '@angular/core/rxjs-interop' {
  import type { OutputRef } from '@angular/core';
  import type { Observable } from 'rxjs';
  export function outputFromObservable<T>(source: Observable<T>, options?: { alias?: string }): OutputRef<T>;
}

declare module 'rxjs' {
  export class Observable<T> {
    subscribe(callback: (value: T) => void): void;
  }
  export class Subject<T> extends Observable<T> {
    next(value: T): void;
  }
}
