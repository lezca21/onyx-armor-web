import { act, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import messages from '../../../messages/en.json';
import { useQuoteStore } from './quote-store';
import { QuoteView } from './quote-view';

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

const catalog = {
  patrol: {
    href: '/products/patrol/',
    image: { src: '/patrol.webp', alt: 'Patrol' },
    sizes: ['M', 'L'],
    colors: ['Black', 'Navy'],
  },
};

function renderView() {
  return render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <QuoteView catalog={catalog} />
    </NextIntlClientProvider>,
  );
}

function fill(name: RegExp, value: string) {
  fireEvent.change(screen.getByRole('textbox', { name }), { target: { value } });
}

beforeEach(() => {
  useQuoteStore.setState({
    items: [{ kind: 'product', slug: 'patrol', name: 'Patrol', quantity: 2 }],
  });
  window.scrollTo = vi.fn();
});
afterEach(() => useQuoteStore.setState({ items: [] }));

describe('QuoteView', () => {
  it('shows the empty state without items', () => {
    useQuoteStore.setState({ items: [] });
    renderView();
    expect(screen.getByRole('link', { name: 'Browse products' })).toBeInTheDocument();
  });

  it('edits size, color and quantity of a line', () => {
    renderView();
    fireEvent.change(screen.getByRole('combobox', { name: 'Size — Patrol' }), {
      target: { value: 'L' },
    });
    fireEvent.change(screen.getByRole('combobox', { name: 'Color — Patrol' }), {
      target: { value: 'Navy' },
    });
    fireEvent.click(screen.getByRole('button', { name: '+ Quantity — Patrol' }));
    expect(useQuoteStore.getState().items[0]).toMatchObject({
      size: 'L',
      color: 'Navy',
      quantity: 3,
    });
    fireEvent.click(screen.getByRole('button', { name: '− Quantity — Patrol' }));
    fireEvent.change(screen.getByRole('spinbutton', { name: 'Quantity — Patrol' }), {
      target: { value: '7' },
    });
    expect(useQuoteStore.getState().items[0]?.quantity).toBe(7);
    fireEvent.click(screen.getByRole('button', { name: 'Remove Patrol' }));
    expect(useQuoteStore.getState().items).toHaveLength(0);
  });

  it('shows inline errors, then a local confirmation that sends nothing', async () => {
    vi.useFakeTimers();
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderView();
    fireEvent.click(screen.getByRole('button', { name: /Send request/ }));
    expect(screen.getByText('Check 5 fields before sending.')).toBeInTheDocument();
    act(() => vi.runAllTimers());
    expect(document.activeElement).toHaveAttribute('name', 'name');
    vi.useRealTimers();

    fill(/^Full name/, 'Test Officer');
    fill(/^Agency/, 'Test County Sheriff');
    fill(/^State or country/, 'Florida');
    fill(/^Work email/, 'officer@example.gov');
    fireEvent.change(screen.getByRole('combobox', { name: /How will you purchase/ }), {
      target: { value: 'naspo' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send request/ }));

    expect(screen.getByRole('status')).toHaveTextContent(/Reference DEMO-/);
    expect(screen.getByText(/NASPO ValuePoint contract/)).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();

    const createObjectURL = vi.fn(() => 'blob:summary');
    Object.assign(URL, { createObjectURL, revokeObjectURL: vi.fn() });
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    fireEvent.click(screen.getByRole('button', { name: 'Download summary' }));
    expect(createObjectURL).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();

    window.print = vi.fn();
    fireEvent.click(screen.getByRole('button', { name: 'Print or save as PDF' }));
    expect(window.print).toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'Start a new request' }));
    expect(useQuoteStore.getState().items).toHaveLength(0);
  });
});
