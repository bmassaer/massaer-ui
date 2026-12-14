import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// jsdom kent showModal/close van <dialog> niet volledig.
HTMLDialogElement.prototype.showModal = function () { this.setAttribute('open', ''); };
HTMLDialogElement.prototype.close = function () {
  if (!this.hasAttribute('open')) return;
  this.removeAttribute('open');
  this.dispatchEvent(new Event('close'));
};
afterEach(() => cleanup());
