import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { VerifiedNijClaim } from '@/domain/nij';
import { PanelFinder, type FinderPanel } from './panel-finder';

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));
vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));
vi.mock('@/features/quote/add-to-quote-button', () => ({
  AddToQuoteButton: ({ name }: { name: string }) => <button type="button">Add {name}</button>,
}));

const claim = (level: string, model: string): VerifiedNijClaim => ({
  status: 'verified',
  standard: '0101.06',
  level,
  model,
  cplUrl: 'https://cjttec.org/cpl-ballistic-armor-06/',
  verifiedAt: '2026-11-30',
});

const panels: FinderPanel[] = [
  { slug: 'a', name: 'Alpha IIIA', level: 'IIIA', fit: 'male', claim: claim('IIIA', 'A-1') },
  {
    slug: 'b',
    name: 'Bravo IIIA Female',
    level: 'IIIA',
    fit: 'female',
    claim: claim('IIIA', 'B-1'),
    density: '0.89 lb/ft²',
    image: { src: '/b.webp', alt: 'Bravo panel' },
  },
  { slug: 'c', name: 'Charlie II', level: 'II', fit: 'male', claim: claim('II', 'C-1') },
];

const labels = {
  level: 'NIJ level',
  fit: 'Fit',
  all: 'All',
  fitMale: 'Standard',
  fitFemale: 'Female-specific',
  clear: 'Clear filters',
  results: ['No panels match', '1 panel', '2 panels', '3 panels'],
};

afterEach(() => window.history.replaceState(null, '', '/'));

describe('PanelFinder', () => {
  it('filters by level and fit, shows counts and keeps the choice in the URL', () => {
    render(<PanelFinder panels={panels} levels={['II', 'IIIA']} labels={labels} />);
    expect(screen.getByRole('status')).toHaveTextContent('3 panels');

    fireEvent.click(screen.getByRole('button', { name: /^IIIA/ }));
    expect(window.location.search).toBe('?level=IIIA');
    expect(screen.getByRole('status')).toHaveTextContent('2 panels');
    expect(screen.queryByText('Charlie II')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^Female-specific/ }));
    expect(window.location.search).toBe('?level=IIIA&fit=female');
    expect(screen.getByRole('status')).toHaveTextContent('1 panel');
    expect(screen.getByText('0.89 lb/ft²')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(window.location.search).toBe('');
    expect(screen.getByRole('status')).toHaveTextContent('3 panels');
  });

  it('reads the filter from the URL on load and disables empty choices', () => {
    window.history.replaceState(null, '', '/?level=II');
    render(<PanelFinder panels={panels} levels={['II', 'IIIA']} labels={labels} />);
    expect(screen.getByRole('status')).toHaveTextContent('1 panel');
    expect(screen.getByRole('button', { name: /^Female-specific/ })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: /^Standard/ }));
    fireEvent.click(screen.getAllByRole('button', { name: /^All/ })[1]!);
    fireEvent.click(screen.getAllByRole('button', { name: /^All/ })[0]!);
    expect(screen.getByRole('status')).toHaveTextContent('3 panels');
  });
});
