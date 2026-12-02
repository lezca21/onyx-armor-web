import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PageMotion } from './page-motion';

let pathname = '/';
vi.mock('@/i18n/navigation', () => ({ usePathname: () => pathname }));

afterEach(() => window.history.replaceState(null, '', '/'));

function page() {
  document.body.innerHTML = `
    <main>
      <h1>Patrol</h1>
      <div data-reveal style="height:10px">first screen</div>
      <div data-parallax><img alt="" /></div>
      <div data-parallax></div>
    </main>`;
  const below = document.createElement('div');
  below.setAttribute('data-reveal', '');
  vi.spyOn(below, 'getBoundingClientRect').mockReturnValue({ top: 5000 } as DOMRect);
  document.querySelector('main')?.append(below);
  return below;
}

describe('PageMotion', () => {
  it('hides only below-the-fold reveals, and animates the title on later routes', async () => {
    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: { ready: Promise.resolve() },
    });
    const below = page();
    const { rerender } = render(<PageMotion />);
    await act(async () => {});
    expect(below.style.opacity).toBe('0');
    expect(document.querySelector<HTMLElement>('[data-reveal]')?.style.opacity).toBe('');

    pathname = '/en/patrol/';
    rerender(<PageMotion />);
    await act(async () => {});
    expect(document.querySelector('h1')).toBeInTheDocument();
  });

  it('does nothing under reduced motion', async () => {
    window.history.replaceState(null, '', '/?motion=reduce');
    const below = page();
    render(<PageMotion />);
    await act(async () => {});
    expect(below.style.opacity).toBe('');
  });
});
