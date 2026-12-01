import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MotionProvider, useMotionPreference } from './motion-provider';
import { Reveal } from './reveal';

function mockReducedMotion(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  );
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { ready: Promise.resolve() },
  });
}

function Preference() {
  return <p>{useMotionPreference()}</p>;
}

afterEach(() => {
  vi.unstubAllGlobals();
  delete document.documentElement.dataset.motion;
});

describe('MotionProvider', () => {
  it('reports reduced motion and never starts smooth scrolling', async () => {
    mockReducedMotion(true);
    render(
      <MotionProvider>
        <Preference />
      </MotionProvider>,
    );
    expect(await screen.findByText('reduce')).toBeInTheDocument();
    expect(document.documentElement.dataset.motion).toBe('reduce');
    expect(document.documentElement.className).not.toContain('lenis');
  });

  it('enables full motion when the OS allows it', async () => {
    mockReducedMotion(false);
    const { unmount } = render(
      <MotionProvider>
        <Preference />
      </MotionProvider>,
    );
    expect(await screen.findByText('full')).toBeInTheDocument();
    expect(document.documentElement.dataset.motion).toBe('full');
    unmount();
  });
});

describe('Reveal', () => {
  it('keeps content visible under reduced motion', async () => {
    mockReducedMotion(true);
    render(
      <MotionProvider>
        <Reveal preset="stagger">
          <p>First</p>
          <p>Second</p>
        </Reveal>
      </MotionProvider>,
    );
    expect(await screen.findByText('Second')).toBeVisible();
  });

  it('prepares content for the reveal when motion is allowed', async () => {
    mockReducedMotion(false);
    render(
      <MotionProvider>
        <Reveal>
          <p>Animated</p>
        </Reveal>
      </MotionProvider>,
    );
    expect(await screen.findByText('Animated')).toBeInTheDocument();
  });
});
