import { act, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';
import messages from '../../../messages/en.json';
import { company } from '@/content/company';
import { contactDetails } from '@/domain/contact-message';
import { ContactPanel } from '@/features/contact/contact-panel';
import { VEST_PARTS } from '@/features/vest3d/parts';
import { RegistrationForm } from './registration-form';
import { VestAssembly } from './vest-assembly';

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

const wrap = (ui: React.ReactNode) =>
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      {ui}
    </NextIntlClientProvider>,
  );

afterEach(() => vi.useRealTimers());

describe('VestAssembly', () => {
  it('lists every part with its facts and shows the still vest when WebGL is unavailable', () => {
    vi.useFakeTimers();
    wrap(
      <VestAssembly
        labels={VEST_PARTS.map((p) => ({ title: `Part ${p.id}`, details: [`Fact ${p.id}`] }))}
        poster={{ src: '/poster.webp', alt: 'Still vest' }}
        note="Illustrative"
        heading={{ eyebrow: 'Inside', title: 'Built part by part.', hint: 'Scroll' }}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Built part by part.' })).toBeInTheDocument();
    expect(screen.getAllByText('Part back-panel').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Fact molle').length).toBeGreaterThan(0);
    act(() => vi.runAllTimers());
    expect(screen.getByRole('img', { name: 'Still vest' })).toBeInTheDocument();
    expect(document.querySelector('[data-vest-tier]')).toHaveAttribute('data-vest-tier', 'poster');
  });
});

describe('RegistrationForm', () => {
  it('validates the official fields and confirms without sending', () => {
    wrap(<RegistrationForm />);
    fireEvent.click(screen.getByRole('button', { name: /Register vest/ }));
    expect(screen.getByText('Enter a 5-digit ZIP code.')).toBeInTheDocument();

    const today = new Date().toISOString().slice(0, 10);
    const values: Record<string, string> = {
      'Officer name': 'Test Officer',
      'Department / agency': 'Test County Sheriff',
      Email: 'officer@example.gov',
      Address: '1 Main St',
      City: 'Miami',
      State: 'FL',
      'ZIP code': '33122',
      'Phone number': '305 000 0000',
      'Model number': 'Patrol',
      'Serial number': 'SN-0001',
      'Date of purchase': today,
      'Place of purchase': 'Onyx Armor',
    };
    for (const [label, value] of Object.entries(values)) {
      fireEvent.change(screen.getByLabelText(new RegExp(`^${label}`)), { target: { value } });
    }
    fireEvent.click(screen.getByRole('button', { name: /Register vest/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Nothing was sent');
    fireEvent.click(screen.getByRole('button', { name: /Register another vest/ }));
    expect(screen.getByRole('button', { name: /Register vest/ })).toBeInTheDocument();
  });
});

describe('ContactPanel', () => {
  it('opens from the red button with the three contact areas', () => {
    wrap(<ContactPanel contact={contactDetails(company)} />);
    fireEvent.click(screen.getByRole('button', { name: 'Contact us' }));
    const dialog = screen.getByRole('dialog', { name: 'Talk to Onyx in Miami.' });
    expect(dialog).toHaveTextContent('Send us a message');
    expect(dialog).toHaveTextContent('Contact information');
    expect(dialog).toHaveTextContent('Location');
    fireEvent.click(screen.getByRole('button', { name: 'Close contact' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
