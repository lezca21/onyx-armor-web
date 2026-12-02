import { fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { describe, expect, it } from 'vitest';
import messages from '../../../messages/en.json';
import { ContactForm } from './contact-form';

describe('ContactForm', () => {
  it('validates in the browser and confirms without sending', () => {
    render(
      <NextIntlClientProvider locale="en" messages={messages}>
        <ContactForm />
      </NextIntlClientProvider>,
    );
    fireEvent.click(screen.getByRole('button', { name: /Send message/ }));
    expect(screen.getAllByText('This field is required.')).toHaveLength(2);
    expect(screen.getByText('Enter a valid email address.')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Full name/), { target: { value: 'Test Officer' } });
    fireEvent.change(screen.getByLabelText(/Email/), { target: { value: 'officer@example.gov' } });
    fireEvent.change(screen.getByLabelText(/Message/), { target: { value: 'Need a refit.' } });
    fireEvent.click(screen.getByRole('button', { name: /Send message/ }));
    expect(screen.getByRole('status')).toHaveTextContent('Nothing was sent');
  });
});
