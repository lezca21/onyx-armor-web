import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { lightRadius, type StagePoint } from './contract';
import { CssSpotlight } from './css-spotlight';
import { createPointerSource } from './pointer-source';
import { SpotlightIsland } from './spotlight-island';

const image = {
  src: '/images/hero/officer-carrier.webp',
  sizes: '100vw',
  objectPosition: '50% 22%',
};

afterEach(() => vi.restoreAllMocks());

describe('lightRadius', () => {
  it('scales with the stage and stays within bounds', () => {
    expect(lightRadius(1000, 600)).toBe(204);
    expect(lightRadius(200, 200)).toBe(110);
    expect(lightRadius(4000, 3000)).toBe(320);
  });
});

function stageInArea() {
  const area = document.createElement('section');
  const stage = document.createElement('div');
  area.append(stage);
  document.body.append(area);
  Object.defineProperty(stage, 'clientWidth', { value: 400 });
  Object.defineProperty(stage, 'clientHeight', { value: 500 });
  vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue({
    left: 100,
    top: 50,
  } as DOMRect);
  return { area, stage };
}

function pointer(type: string, init: { clientX: number; clientY: number; pointerType: string }) {
  const event = new Event(type) as Event & typeof init;
  Object.assign(event, init);
  return event;
}

describe('createPointerSource', () => {
  it('starts on the vest, follows the pointer in stage coordinates and rests on leave', () => {
    const { area, stage } = stageInArea();
    const points: StagePoint[] = [];
    const unsubscribe = createPointerSource(stage, area).subscribe((p) => points.push(p));

    area.dispatchEvent(
      pointer('pointermove', { clientX: 300, clientY: 250, pointerType: 'mouse' }),
    );
    area.dispatchEvent(pointer('pointerleave', { clientX: 0, clientY: 0, pointerType: 'mouse' }));
    area.dispatchEvent(pointer('pointerleave', { clientX: 0, clientY: 0, pointerType: 'touch' }));

    expect(points).toEqual([
      { x: 208, y: 200 },
      { x: 200, y: 200 },
      { x: 208, y: 200 },
    ]);
    unsubscribe();
    area.dispatchEvent(pointer('pointermove', { clientX: 1, clientY: 1, pointerType: 'mouse' }));
    expect(points).toHaveLength(3);
  });
});

describe('CssSpotlight', () => {
  it('renders a decorative shade and no second copy of the photo', () => {
    const subscribe = vi.fn(() => () => {});
    const { container } = render(<CssSpotlight image={image} source={{ subscribe }} />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.querySelector('img')).toBeNull();
    expect(container.querySelector('[data-spotlight-shade]')).toBeInTheDocument();
    expect(subscribe).toHaveBeenCalledOnce();
  });
});

describe('SpotlightIsland', () => {
  it('chooses a renderer after mount and keeps the photo static without one', async () => {
    const area = document.createElement('section');
    document.body.append(area);
    const { container } = render(<SpotlightIsland image={image} />, { container: area });
    await act(async () => {});
    const tier = container.querySelector('[data-spotlight]')?.getAttribute('data-spotlight');
    // jsdom has no WebGL and no fine pointer: the CSS renderer is the expected choice.
    expect(tier).toBe('css');
  });
});
