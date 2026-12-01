import { ViewTransition, type ReactNode } from 'react';

/**
 * Wraps a page's content so route changes cross-fade with a short rise (View Transitions API,
 * React 19.3). Put it in each page, not in a layout: layouts persist, so enter/exit never fire
 * there. Browsers without the API swap instantly; reduced motion disables the animation in CSS.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      {children}
    </ViewTransition>
  );
}

/** Shared-element name so a product photo morphs from its card into the product page. */
export function productImageTransitionName(slug: string): string {
  return `product-image-${slug}`;
}
