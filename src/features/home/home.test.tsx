import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { shouldAnimate } from '@/lib/motion/should-animate';
import { CountUp } from './count-up';
import { ManifestoReveal } from './manifesto-reveal';
import { VestStageView, type StageStep } from './vest-stage-view';

vi.mock('next/image', () => ({
  default: ({ src, alt, ...rest }: { src: string; alt: string; 'aria-hidden'?: boolean }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} aria-hidden={rest['aria-hidden']} />
  ),
}));

type Callback = (entries: Partial<IntersectionObserverEntry>[]) => void;
let observed: Callback | undefined;

beforeEach(() => {
  observed = undefined;
  class IntersectionObserverStub {
    constructor(callback: Callback) {
      observed = callback;
    }
    observe() {}
    disconnect() {}
  }
  vi.stubGlobal('IntersectionObserver', IntersectionObserverStub);
});

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, '', '/');
});

const frames = [
  { src: '/a.webp', alt: 'Studio' },
  { src: '/b.webp', alt: 'Side' },
  { src: '/c.webp', alt: 'Black' },
  { src: '/d.webp', alt: 'Green' },
];
const steps: StageStep[] = [
  { id: 'one', label: 'Step 1', title: 'Protection', body: 'p', frame: 0 },
  { id: 'color', label: 'Step 2', title: 'Colors', body: 'c', frame: 1 },
];

describe('VestStageView', () => {
  it('shows the photo of the step in view and lets the color swatches switch it', () => {
    render(
      <VestStageView
        frames={frames}
        steps={steps}
        swatches={[2, 3]}
        swatchStep="color"
        swatchLabel="Show this color"
        footer={<a href="/quote/">Quote</a>}
      />,
    );
    expect(screen.getByAltText('Studio')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Quote' })).toBeInTheDocument();

    const second = document.querySelector('[data-step="1"]');
    act(() => observed?.([{ isIntersecting: true, target: second as Element }]));
    expect(screen.getByAltText('Side')).toBeInTheDocument();
    expect(screen.queryByAltText('Studio')).not.toBeInTheDocument();

    const green = screen.getByRole('button', { name: 'Show this color: Green' });
    fireEvent.click(green);
    expect(green).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByAltText('Green')).toBeInTheDocument();

    act(() => observed?.([{ isIntersecting: false, target: second as Element }]));
    expect(screen.getByAltText('Green')).toBeInTheDocument();
  });
});

describe('shouldAnimate', () => {
  it('follows the context, the OS setting and the ?motion override', () => {
    expect(shouldAnimate('reduce')).toBe(false);
    expect(shouldAnimate('full')).toBe(true);
    window.history.replaceState(null, '', '/?motion=reduce');
    expect(shouldAnimate('full')).toBe(false);
  });
});

describe('CountUp and ManifestoReveal', () => {
  it('render their final content in the HTML', () => {
    render(
      <>
        <CountUp value={0.69} decimals={2} />
        <ManifestoReveal>
          <p>
            <span data-word>Every</span> <span data-word>carrier</span>
          </p>
        </ManifestoReveal>
      </>,
    );
    expect(screen.getByText('Every')).toBeInTheDocument();
  });

  it('keep the final value when motion is reduced', () => {
    window.history.replaceState(null, '', '/?motion=reduce');
    render(<CountUp value={2017} from={1990} />);
    expect(screen.getByText('2017')).toBeInTheDocument();
  });
});
