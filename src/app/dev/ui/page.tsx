import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { company } from '@/content/company';
import { catalog } from '@/content/catalog';
import { image } from '@/content/images';
import { isVerified } from '@/domain/nij';
import { toSummary } from '@/domain/product';
import { Button } from '@/components/ui/button';
import { Container, Eyebrow, Heading, Section, Text } from '@/components/ui/layout';
import { NijBadge } from '@/components/ui/nij-badge';
import { ProductCard } from '@/components/ui/product-card';
import { SpecTable } from '@/components/ui/spec-table';
import { TrustStrip } from '@/components/ui/trust-strip';
import { Testimonial } from '@/components/ui/testimonial';
import { assertDevOnly } from '../dev-only';
import { DevUiInteractive } from './interactive';

export const metadata: Metadata = { title: 'UI catalog (dev only)' };

/** Every design-system component and state on one page (play test + visual snapshots). */
export default function DevUiPage() {
  assertDevOnly();
  const panel = catalog.find((p) => p.slug === 'pro-air-iiia');
  if (!panel || panel.kind !== 'panel' || !isVerified(panel.nij)) {
    throw new Error('PRO-AIR IIIA must be a verified panel');
  }
  const apollo = catalog.find((p) => p.slug === 'apollo');
  const patrol = catalog.find((p) => p.slug === 'patrol');
  if (!apollo || !patrol) throw new Error('Missing demo products');

  return (
    <main>
      <Section space="lg">
        <Container className="space-y-6">
          <Eyebrow>Design system · B · Technical premium</Eyebrow>
          <Heading level={1} size="hero">
            UI catalog
          </Heading>
          <Text size="lg" tone="muted" className="max-w-2xl">
            Every component of the Onyx Armor proposal and its states. Dev only: this page is not
            part of the published site.
          </Text>
        </Container>
      </Section>

      <Section tone="raised" aria-labelledby="typography">
        <Container className="space-y-6">
          <Heading level={2} size="md" id="typography">
            Typography
          </Heading>
          <Heading level={3} size="xl">
            Body armor, made to measure
          </Heading>
          <Heading level={3} size="lg">
            Certified and clear
          </Heading>
          <Heading level={3} size="sm">
            Small heading
          </Heading>
          <Text size="lg">Large body text for introductions, 18–20 px.</Text>
          <Text>Body text, 16 px minimum, line height 1.6.</Text>
          <Text size="sm" tone="muted">
            Muted small text for captions and secondary information.
          </Text>
        </Container>
      </Section>

      <Section aria-labelledby="buttons">
        <Container className="space-y-6">
          <Heading level={2} size="md" id="buttons">
            Buttons
          </Heading>
          <div className="flex flex-wrap items-center gap-4">
            <Button>Request a quote</Button>
            <Button size="lg" icon={<ArrowRight aria-hidden="true" className="size-4" />}>
              Request a quote
            </Button>
            <Button variant="secondary">Find your vest</Button>
            <Button variant="ghost">Download datasheet</Button>
            <Button variant="inverse">Design your carrier</Button>
            <Button disabled>Disabled</Button>
            <Button asChild variant="secondary">
              <a href="#buttons">Link styled as button</a>
            </Button>
          </div>
        </Container>
      </Section>

      <Section tone="raised" aria-labelledby="badges">
        <Container className="space-y-6">
          <Heading level={2} size="md" id="badges">
            NIJ badge and specifications
          </Heading>
          <NijBadge claim={panel.nij} />
          <SpecTable
            caption="PRO-AIR IIIA specifications"
            rows={[
              { label: 'Protection', value: <NijBadge claim={panel.nij} /> },
              { label: 'Model', value: panel.nij.model },
              { label: 'Areal density (lb/ft²)', value: panel.arealDensityPsf },
              { label: 'Sizes', value: panel.sizes.join(', ') },
              { label: 'Warranty', value: `${company.warranty.panelsMonths} months` },
            ]}
            className="max-w-xl"
          />
        </Container>
      </Section>

      <Section tone="light" aria-labelledby="cards">
        <Container className="space-y-6">
          <Heading level={2} size="md" id="cards">
            Product cards
          </Heading>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[patrol, apollo, panel].map((product) => (
              <ProductCard
                key={product.slug}
                product={toSummary(product)}
                locale="en"
                eyebrow={product.kind === 'panel' ? 'Ballistic panel' : 'Carrier'}
                badge={
                  product.kind === 'panel' && isVerified(product.nij) ? (
                    <NijBadge claim={product.nij} tone="light" />
                  ) : undefined
                }
                link={(children, className) => (
                  <a href="#cards" className={className}>
                    {children}
                  </a>
                )}
                action={
                  <Button variant="primary" size="md">
                    + Quote
                  </Button>
                }
              />
            ))}
          </div>
        </Container>
      </Section>

      <Section aria-labelledby="trust">
        <Container className="space-y-6">
          <Heading level={2} size="md" id="trust">
            Trust strip
          </Heading>
          <TrustStrip
            items={company.certifications.map((c) => ({
              id: c.id,
              name: c.name,
              detail: c.detail.en,
              image: image(c.imageId),
              ...(c.href ? { href: c.href } : {}),
            }))}
          />
          <Text size="sm" tone="muted">
            Testimonial (renders nothing until a real, permitted testimonial exists):
          </Text>
          <Testimonial data={undefined} />
        </Container>
      </Section>

      <DevUiInteractive />
    </main>
  );
}
