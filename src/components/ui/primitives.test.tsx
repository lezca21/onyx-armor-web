import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Button } from './button';
import { Accordion, Dialog } from './disclosure';
import { Container, Eyebrow, Heading, Section, Text } from './layout';

describe('Button', () => {
  it('exposes its label once to assistive technology', () => {
    render(<Button>Request a quote</Button>);
    expect(screen.getByRole('button', { name: 'Request a quote' })).toBeInTheDocument();
  });

  it('uses the accent only for the primary variant', () => {
    render(
      <>
        <Button>Primary</Button>
        <Button variant="secondary">Secondary</Button>
      </>,
    );
    expect(screen.getByRole('button', { name: 'Primary' }).className).toContain('bg-accent');
    expect(screen.getByRole('button', { name: 'Secondary' }).className).not.toContain('bg-accent');
  });

  it('renders a link with button styles when asChild is set', () => {
    render(
      <Button asChild variant="secondary" size="lg">
        <a href="/en/products/">Find your vest</a>
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Find your vest' });
    expect(link).toHaveAttribute('href', '/en/products/');
    expect(link.className).toContain('rounded-full');
  });
});

describe('layout primitives', () => {
  it('keeps the semantic level independent from the visual size', () => {
    render(
      <Section tone="light" aria-label="Demo">
        <Container>
          <Eyebrow>Concealable</Eyebrow>
          <Heading level={2} size="hero">
            Apollo
          </Heading>
          <Text tone="muted">Low-profile vest.</Text>
        </Container>
      </Section>,
    );
    const heading = screen.getByRole('heading', { level: 2, name: 'Apollo' });
    expect(heading.className).toContain('display');
    expect(screen.getByRole('region', { name: 'Demo' }).className).toContain('bg-bone');
    expect(screen.getByText('Low-profile vest.').className).toContain('text-ink-300');
  });
});

describe('Accordion', () => {
  it('opens one item at a time', async () => {
    const user = userEvent.setup();
    render(
      <Accordion
        items={[
          { id: 'a', title: 'Fit', content: '60-day fit guarantee' },
          { id: 'b', title: 'Warranty', content: '60-month panel warranty' },
        ]}
      />,
    );
    await user.click(screen.getByRole('button', { name: 'Fit' }));
    expect(screen.getByText('60-day fit guarantee')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Warranty' }));
    expect(screen.queryByText('60-day fit guarantee')).not.toBeInTheDocument();
    expect(screen.getByText('60-month panel warranty')).toBeVisible();
  });
});

describe('Dialog', () => {
  it('opens with a labelled title and closes with Escape', async () => {
    const user = userEvent.setup();
    render(
      <Dialog trigger={<button type="button">Filters</button>} title="Filters" variant="sheet">
        <p>Level</p>
      </Dialog>,
    );
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expect(screen.getByRole('dialog', { name: 'Filters' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
