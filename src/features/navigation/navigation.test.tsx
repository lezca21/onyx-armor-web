import { act, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import messages from '../../../messages/en.json';
import { useQuoteStore } from '@/features/quote/quote-store';
import { toNavProfessions } from './nav-model';
import { QuoteButton } from './quote-button';

vi.mock('@/i18n/navigation', () => ({
  Link: ({ href, ...props }: { href: string } & Record<string, unknown>) => (
    <a href={href} {...props} />
  ),
}));

describe('toNavProfessions', () => {
  it('numbers professions in display order', () => {
    expect(toNavProfessions(['patrol', 'fire-ems'], (p) => p.toUpperCase())).toEqual([
      { slug: 'patrol', label: 'PATROL', index: '01' },
      { slug: 'fire-ems', label: 'FIRE-EMS', index: '02' },
    ]);
  });
});

describe('QuoteButton', () => {
  it('links to the quote page and announces the live item count', () => {
    useQuoteStore.setState({ items: [] });
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <QuoteButton />
      </NextIntlClientProvider>,
    );
    const link = screen.getByRole('link', { name: /Request a quote, Your quote list is empty/ });
    expect(link).toHaveAttribute('href', '/quote/');

    act(() =>
      useQuoteStore
        .getState()
        .add({ kind: 'product', slug: 'apollo', name: 'Apollo', quantity: 3 }),
    );
    expect(screen.getByRole('link', { name: /3 items in your quote list/ })).toBeInTheDocument();
  });
});
