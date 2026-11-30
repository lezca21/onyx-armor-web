## What

<!-- One or two sentences: what this PR changes. -->

Closes #

## Why

<!-- The task's goal and acceptance criterion from the issue. -->

## How to test

1. `npm run check`
2. `npm run build && npm run test:e2e`
3. <!-- Manual steps for the play test, with URLs. -->

## Screenshots

<!-- Desktop 1440px and mobile 375px for UI changes (Playwright `review-screens` artifact). -->

## Checklist

- [ ] Single responsibility: each new module/component does one thing
- [ ] Open/closed: variants and content added through configuration/data, not edits
- [ ] Depends on ports/interfaces (`src/domain/ports`), not concrete adapters
- [ ] Layer rules respected (ESLint passes with no warnings)
- [ ] No invented data; every claim has a source; NIJ claims are verified
- [ ] Accessible: keyboard, focus visible, axe clean, reduced motion respected
- [ ] Tests added or updated; CI green
- [ ] Play test done on desktop and mobile (UI tasks)
