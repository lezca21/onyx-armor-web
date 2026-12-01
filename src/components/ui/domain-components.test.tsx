import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { makePanel } from '@/domain/test-fixtures';
import { isVerified } from '@/domain/nij';
import { toSummary } from '@/domain/product';
import { FormField, Input } from './form-field';
import { NijBadge } from './nij-badge';
import { ProductCard } from './product-card';
import { SpecTable } from './spec-table';
import { Testimonial } from './testimonial';
import { TrustStrip } from './trust-strip';

const claim = makePanel().nij;
if (!isVerified(claim)) throw new Error('fixture must be verified');

const img = {
  src: '/images/products/apollo/01.webp',
  alt: { en: 'Apollo vest' },
  width: 500,
  height: 500,
};

describe('NijBadge', () => {
  it('shows level and standard and links to the CPL listing', () => {
    render(<NijBadge claim={claim} />);
    const link = screen.getByRole('link', { name: /IIIA · NIJ 0101.06, model MODEL-1/ });
    expect(link).toHaveAttribute('href', claim.cplUrl);
    expect(link).toHaveTextContent('IIIA · NIJ 0101.06');
    expect(link.textContent?.toLowerCase()).not.toContain('bulletproof');
  });
});

describe('ProductCard', () => {
  it('renders the summary with a title link and slots', () => {
    render(
      <ProductCard
        product={{ ...toSummary(makePanel()), image: img }}
        locale="en"
        eyebrow="Panel"
        badge={<NijBadge claim={claim} tone="light" />}
        link={(children, className) => (
          <a href="/en/products/panel-a/" className={className}>
            {children}
          </a>
        )}
        action={<button type="button">Add to quote</button>}
      />,
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Panel A' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Panel A' })).toHaveAttribute(
      'href',
      '/en/products/panel-a/',
    );
    expect(screen.getByRole('img', { name: 'Apollo vest' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add to quote' })).toBeInTheDocument();
  });

  it('renders without an image', () => {
    render(
      <ProductCard product={toSummary(makePanel())} locale="en" link={(c) => <span>{c}</span>} />,
    );
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});

describe('SpecTable', () => {
  it('uses row headers for labels', () => {
    render(
      <SpecTable caption="Specifications" rows={[{ label: 'Weight (lb/ft²)', value: '0.89' }]} />,
    );
    expect(screen.getByRole('table', { name: 'Specifications' })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: 'Weight (lb/ft²)' })).toBeInTheDocument();
  });
});

describe('TrustStrip', () => {
  it('links seals that have evidence and leaves the others as text', () => {
    render(
      <TrustStrip
        items={[
          {
            id: 'nij',
            name: 'NIJ 0101.06',
            detail: 'Listed panels',
            image: img,
            href: 'https://cjttec.org/',
          },
          { id: 'usa', name: 'Made in USA', detail: 'Miami, FL', image: img },
        ]}
      />,
    );
    expect(
      screen.getByRole('link', { name: /NIJ 0101.06.*Listed panels.*opens in a new tab/ }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByText('Made in USA')).toBeInTheDocument();
  });
});

describe('FormField', () => {
  it('wires label, hint and error to the control', () => {
    render(
      <FormField label="Agency" hint="Official name" error="Agency is required" required>
        {({ id, describedBy, invalid }) => (
          <Input id={id} aria-describedby={describedBy} aria-invalid={invalid} />
        )}
      </FormField>,
    );
    const input = screen.getByRole('textbox', { name: /Agency/ });
    expect(input).toHaveAccessibleDescription('Official name Agency is required');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent('Agency is required');
  });

  it('renders without hint or error', () => {
    render(<FormField label="Email">{({ id }) => <Input id={id} />}</FormField>);
    expect(screen.getByRole('textbox', { name: 'Email' })).not.toHaveAttribute('aria-describedby');
  });
});

describe('Testimonial', () => {
  it('renders nothing without real data', () => {
    const { container } = render(<Testimonial data={undefined} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('renders quote, name, role and agency', () => {
    render(
      <Testimonial
        data={{
          quote: 'Fits all shift.',
          name: 'J. Doe',
          role: 'Sergeant',
          agency: 'County SO',
          permission: true,
        }}
      />,
    );
    expect(screen.getByText('“Fits all shift.”')).toBeInTheDocument();
    expect(screen.getByText('J. Doe')).toBeInTheDocument();
  });
});
