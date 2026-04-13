import '@testing-library/jest-dom';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';
import { configure } from '@testing-library/react';
import { toHaveNoViolations } from 'jest-axe';
import { expect } from 'vitest';
import { server } from './contract/server';

// jsdom does not implement <dialog> native methods — polyfill for tests
HTMLDialogElement.prototype.showModal = vi.fn(function(this: HTMLDialogElement) {
  this.setAttribute('open', '');
});
HTMLDialogElement.prototype.close = vi.fn(function(this: HTMLDialogElement) {
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
});
HTMLDialogElement.prototype.show = vi.fn(function(this: HTMLDialogElement) {
  this.setAttribute('open', '');
});

expect.extend(toHaveNoViolations);
configure({ asyncUtilTimeout: 5000 });

beforeAll(() => server.listen({ onUnhandledRequest: 'warn' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
