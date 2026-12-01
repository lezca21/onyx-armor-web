import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PageTransition, productImageTransitionName } from './page-transition';

describe('PageTransition', () => {
  it('renders its content untouched (the animation is CSS on the View Transitions API)', () => {
    render(
      <PageTransition>
        <main>Page</main>
      </PageTransition>,
    );
    expect(screen.getByRole('main')).toHaveTextContent('Page');
  });

  it('builds a stable shared-element name per product', () => {
    expect(productImageTransitionName('apollo')).toBe('product-image-apollo');
  });
});
