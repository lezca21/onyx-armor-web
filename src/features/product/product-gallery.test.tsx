import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ProductGallery } from './product-gallery';

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} />
  ),
}));

const images = [
  { src: '/front.webp', alt: 'Front view', width: 500 },
  { src: '/back.webp', alt: 'Back view', width: 1000 },
];

describe('ProductGallery', () => {
  it('shows the first photo and switches with the thumbnails', () => {
    render(
      <ProductGallery
        images={images}
        transitionName="product-image-patrol"
        photoLabels={['Show photo 1 of 2', 'Show photo 2 of 2']}
        countLabels={['1 / 2', '2 / 2']}
        zoomLabel="Zoom photo"
      />,
    );
    expect(screen.getByAltText('Front view')).toBeInTheDocument();
    const second = screen.getByRole('button', { name: 'Show photo 2 of 2' });
    fireEvent.click(second);
    expect(second).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByAltText('Back view')).toBeInTheDocument();
    expect(screen.getByText('2 / 2')).toBeInTheDocument();
  });

  it('renders nothing without photos and no thumbnails for a single one', () => {
    const { container, rerender } = render(
      <ProductGallery
        images={[]}
        transitionName="x"
        photoLabels={[]}
        countLabels={[]}
        zoomLabel="Zoom"
      />,
    );
    expect(container).toBeEmptyDOMElement();
    rerender(
      <ProductGallery
        images={[images[0]!]}
        transitionName="x"
        photoLabels={['Show photo 1 of 1']}
        countLabels={['1 / 1']}
        zoomLabel="Zoom"
      />,
    );
    expect(screen.queryByRole('button', { name: /Show photo/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Zoom' })).toBeInTheDocument();
  });
});
