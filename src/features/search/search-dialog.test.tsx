import { fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it, vi } from 'vitest';
import messages from '../../../messages/en.json';
import { SearchDialog } from './search-dialog';

const push = vi.fn();
vi.mock('@/i18n/navigation', () => ({
  useRouter: () => ({ push }),
  Link: ({
    href,
    children,
    onClick,
  }: {
    href: string;
    children: React.ReactNode;
    onClick?: () => void;
  }) => (
    <a href={href} onClick={onClick}>
      {children}
    </a>
  ),
}));

const entries = [
  { title: 'Patrol', href: '/products/patrol/', kind: 'Carrier', text: 'MOLLE' },
  { title: 'Support', href: '/support/', kind: 'Page', text: 'warranty sizing' },
];

function renderDialog() {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <SearchDialog entries={entries} />
    </NextIntlClientProvider>,
  );
}

describe('SearchDialog', () => {
  it('opens with Ctrl K, filters as you type and opens the first result on Enter', () => {
    renderDialog();
    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    const input = screen.getByLabelText('Search the site');
    expect(screen.getByRole('status')).toHaveTextContent('Try IIIA');

    fireEvent.change(input, { target: { value: 'rifle' } });
    expect(screen.getByRole('status')).toHaveTextContent('No results for rifle.');

    fireEvent.change(input, { target: { value: 'warranty' } });
    expect(screen.getByRole('status')).toHaveTextContent('1 result');
    fireEvent.submit(input.closest('form') as HTMLFormElement);
    expect(push).toHaveBeenCalledWith('/support/');
  });

  it('opens with "/" outside inputs and closes from a result link', () => {
    renderDialog();
    fireEvent.keyDown(window, { key: '/' });
    fireEvent.change(screen.getByLabelText('Search the site'), { target: { value: 'patrol' } });
    fireEvent.click(screen.getByRole('link', { name: /Patrol/ }));
    expect(screen.queryByLabelText('Search the site')).not.toBeInTheDocument();
  });
});
