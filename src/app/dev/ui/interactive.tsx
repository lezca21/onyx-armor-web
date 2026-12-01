'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Accordion, Dialog } from '@/components/ui/disclosure';
import { FormField, Input } from '@/components/ui/form-field';
import { Container, Heading, Section } from '@/components/ui/layout';

/** Client-side part of the dev UI catalog: form states, accordion and dialogs. */
export function DevUiInteractive() {
  const [agency, setAgency] = useState('');
  const [touched, setTouched] = useState(false);
  const error = touched && agency.trim() === '' ? 'Enter your agency name' : undefined;

  return (
    <>
      <Section tone="raised" aria-labelledby="forms">
        <Container className="grid max-w-3xl gap-6">
          <Heading level={2} size="md" id="forms">
            Form fields
          </Heading>
          <FormField label="Agency" hint="Official department name" required error={error}>
            {({ id, describedBy, invalid }) => (
              <Input
                id={id}
                value={agency}
                aria-describedby={describedBy}
                aria-invalid={invalid}
                onChange={(e) => setAgency(e.target.value)}
                onBlur={() => setTouched(true)}
              />
            )}
          </FormField>
          <FormField label="Email">
            {({ id }) => <Input id={id} type="email" autoComplete="email" />}
          </FormField>
        </Container>
      </Section>

      <Section aria-labelledby="disclosure">
        <Container className="grid max-w-3xl gap-6">
          <Heading level={2} size="md" id="disclosure">
            Accordion and dialogs
          </Heading>
          <Accordion
            items={[
              {
                id: 'fit',
                title: 'What if the vest does not fit?',
                content: 'Every carrier includes a 60-day fit guarantee with one free alteration.',
              },
              {
                id: 'warranty',
                title: 'How long are panels covered?',
                content: 'Ballistic panels carry a 60-month warranty; carriers 12 months.',
              },
            ]}
          />
          <div className="flex flex-wrap gap-4">
            <Dialog
              title="Request a quote"
              description="Centered dialog."
              trigger={<Button variant="secondary">Open dialog</Button>}
            >
              <p>Dialog content.</p>
            </Dialog>
            <Dialog
              title="Filters"
              variant="sheet"
              trigger={<Button variant="secondary">Open bottom sheet</Button>}
            >
              <p>Filter options go here.</p>
            </Dialog>
          </div>
        </Container>
      </Section>
    </>
  );
}
