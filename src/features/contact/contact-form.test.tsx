import { act, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, describe, expect, it, vi } from 'vitest';
import messages from '../../../messages/en.json';
import { company } from '@/content/company';
import { contactDetails } from '@/domain/contact-message';
import { ContactContent } from './contact-content';
import { DEMO_SEND_MS } from './contact-form';

function renderContact() {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <ContactContent contact={contactDetails(company)} />
    </NextIntlClientProvider>,
  );
}

afterEach(() => vi.useRealTimers());

describe('ContactContent', () => {
  it('validates, shows a sending state and confirms without sending anything', () => {
    vi.useFakeTimers();
    renderContact();
    fireEvent.click(screen.getByRole('button', { name: /Send message/ }));
    expect(screen.getAllByText('This field is required.')).toHaveLength(1);
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid phone number.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full name/), { target: { value: 'Test Officer' } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'officer@example.gov' } });
    fireEvent.change(screen.getByLabelText(/Phone number/), { target: { value: '305 000 0000' } });
    fireEvent.change(screen.getByLabelText(/Message/), {
      target: { value: 'We need a refit for six officers.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Send message/ }));
    expect(screen.getByRole('button', { name: /Sending/ })).toBeDisabled();

    act(() => vi.advanceTimersByTime(DEMO_SEND_MS));
    expect(screen.getByRole('status')).toHaveTextContent('nothing was sent');
    expect(screen.getByRole('status')).toHaveTextContent('officer@example.gov');
    fireEvent.click(screen.getByRole('button', { name: /Write another message/ }));
    expect(screen.getByRole('button', { name: /Send message/ })).toBeInTheDocument();
  });

  it('lists the official contact data and loads Google Maps only on request', () => {
    renderContact();
    expect(screen.getByRole('link', { name: /\(800\) 553-4473/ })).toHaveAttribute(
      'href',
      'tel:+18005534473',
    );
    expect(screen.getByRole('link', { name: /info@onyxarmor.com/ })).toHaveAttribute(
      'href',
      'mailto:info@onyxarmor.com',
    );
    expect(screen.queryByText('WhatsApp')).not.toBeInTheDocument();
    expect(document.querySelector('iframe')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Show Google Maps/ }));
    expect(document.querySelector('iframe')).toHaveAttribute(
      'title',
      'Map: Onyx Armor, 7359 NW 34 St, Miami, FL 33122',
    );
  });
});
