import { act, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import messages from '../../../messages/en.json';
import { useQuoteStore } from '@/features/quote/quote-store';
import { DesktopNav } from './desktop-nav';
import { LanguageMenu } from './language-menu';
import { isActivePath, isCatalogPath, toNavProfessions } from './nav-model';
import { QuoteButton } from './quote-button';

const pathname = vi.hoisted(() => ({ current: '/' }));
vi.mock('@/i18n/navigation', () => ({
  usePathname: () => pathname.current,
  Link: ({
    href,
    locale,
    ...props
  }: { href: string; locale?: string } & Record<string, unknown>) => (
    <a href={href} data-locale={locale} {...props} />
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

describe('isActivePath / isCatalogPath', () => {
  it('matches the current page and its sections; home only matches itself', () => {
    expect(isActivePath('/', '/')).toBe(true);
    expect(isActivePath('/about/', '/')).toBe(false);
    expect(isActivePath('/support', '/support/')).toBe(true);
    expect(isActivePath('/support/sizing/', '/support/')).toBe(true);
    expect(isActivePath('/supporters/', '/support/')).toBe(false);
  });

  it('treats profession and product pages as the catalog', () => {
    expect(isCatalogPath('/products/apollo/', ['patrol'])).toBe(true);
    expect(isCatalogPath('/patrol/', ['patrol'])).toBe(true);
    expect(isCatalogPath('/nij/', ['patrol'])).toBe(false);
  });
});

describe('DesktopNav', () => {
  it('marks the current page and lists the professions under Products', () => {
    pathname.current = '/patrol/';
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <DesktopNav
          professions={[
            { slug: 'patrol', label: 'Patrol', index: '01' },
            { slug: 'fire-ems', label: 'Fire / EMS', index: '02', photo: '/images/x.webp' },
          ]}
        />
      </NextIntlClientProvider>,
    );
    const nav = screen.getByRole('navigation', { name: 'Main' });
    expect(nav).toBeInTheDocument();
    const products = screen.getByRole('button', { name: 'Products' });
    expect(products).toHaveAttribute('data-active');
    expect(screen.getByRole('link', { name: 'About' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Warranty' })).toHaveAttribute(
      'href',
      '/support/#warranty',
    );
    expect(screen.getByRole('link', { name: 'Terms & conditions' })).toHaveAttribute(
      'href',
      '/terms/',
    );

    fireEvent.click(products);
    expect(screen.getByRole('link', { name: /Fire \/ EMS/ })).toHaveAttribute('href', '/fire-ems/');
    // A second click (e.g. after hover opened it) keeps the dropdown open.
    fireEvent.click(products);
    expect(screen.getByRole('link', { name: /Patrol/ })).toBeInTheDocument();
  });

  it('underlines Home on the home page', () => {
    pathname.current = '/';
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <DesktopNav professions={[]} />
      </NextIntlClientProvider>,
    );
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
  });
});

describe('LanguageMenu', () => {
  it('names the current language and shows Spanish as coming soon', () => {
    pathname.current = '/about/';
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <LanguageMenu />
      </NextIntlClientProvider>,
    );
    const trigger = screen.getByRole('button', { name: 'Language: English' });
    fireEvent.pointerDown(trigger, { button: 0, pointerType: 'mouse' });
    expect(screen.getByRole('menuitem', { name: /English/ })).toHaveAttribute('href', '/about/');
    expect(screen.getByRole('menuitem', { name: /Español/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });
});
