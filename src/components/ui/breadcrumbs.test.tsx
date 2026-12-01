import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Breadcrumbs } from './breadcrumbs';

describe('Breadcrumbs', () => {
  it('links ancestors and marks the current page', () => {
    render(
      <Breadcrumbs
        label="Breadcrumb"
        items={[
          { label: 'Home', href: '/' },
          { label: 'Concealable', href: '/concealable/' },
          { label: 'Apollo' },
        ]}
        renderLink={(href, children) => <a href={href}>{children}</a>}
      />,
    );
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(nav).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Concealable' })).toHaveAttribute(
      'href',
      '/concealable/',
    );
    expect(screen.getByText('Apollo')).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('link', { name: 'Apollo' })).not.toBeInTheDocument();
  });
});
