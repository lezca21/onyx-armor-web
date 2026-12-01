# Onyx Armor — website design proposal

A navigable proposal for a new [Onyx Armor](https://onyxarmor.com) website: a Miami manufacturer of
NIJ-certified body armor. The goal is simple: **an agency buyer verifies certification, finds the
right model and requests a quote in three clicks or fewer**, on a site that feels as serious as the
factory behind it.

> **This is a design proposal, not the official Onyx Armor website.** It is not indexed by search
> engines and its forms are demos that send no data.

## Status

| Feature | Scope                                                   | Status      |
| ------- | ------------------------------------------------------- | ----------- |
| F0      | Foundations: tooling, tests, CI, GitHub Pages           | In progress |
| F1      | Real content and graphic assets                         | Planned     |
| F2      | Design system                                           | Planned     |
| F3      | Navigable skeleton (i18n, motion engine, quote list)    | Planned     |
| F4      | Flashlight hero                                         | Planned     |
| F5–F9   | Product page, quote, catalog, NIJ standards, home       | Planned     |
| F10–F13 | Configurator integration, trust pages, Spanish, release | Planned     |

Tasks and progress live in the repository [issues and milestones](../../milestones).

## Stack

| Layer                | Choice                                                      |
| -------------------- | ----------------------------------------------------------- |
| Framework            | Next.js 16 (App Router, static export) · React 19           |
| Language             | TypeScript 6 (strict)                                       |
| Styling              | Tailwind CSS 4 with design tokens                           |
| Motion               | GSAP 3 (ScrollTrigger, SplitText) + Lenis                   |
| WebGL                | three.js, loaded lazily for the hero only                   |
| i18n / state / forms | next-intl · Zustand · React Hook Form + Zod                 |
| Tests                | Vitest + Testing Library · Playwright + axe · Lighthouse CI |
| Quality              | ESLint 9 · Prettier · Husky + lint-staged · commitlint      |

## Getting started

Requires **Node 24** (see `.nvmrc`).

```bash
npm install
npm run dev          # http://localhost:3000
npm run check        # types + lint + unit tests
npm run build        # static export to out/
npm run test:e2e     # Playwright + axe against out/
```

## Architecture

Layered and SOLID: pure domain rules and ports in `src/domain`, adapters in `src/infrastructure`,
UI per feature in `src/features`, design system in `src/components/ui`. GSAP is registered once in
`src/lib/motion`; three.js lives only in `webgl/` folders. ESLint enforces these boundaries.
See [`docs/decisions.md`](docs/decisions.md) for the decision log.

## Contributing workflow

- One issue per task, grouped in a milestone per feature; branch `t<feature>.<n>-<slug>`.
- [Conventional Commits](https://www.conventionalcommits.org/) (checked by commitlint).
- One PR per task, squash-merged when CI is green, the code review passes and, for UI tasks,
  the play test on desktop and mobile is approved.

## Credits and license

Onyx Armor name, logos, photographs and product data belong to Onyx Armor. The GSAP skills in
`.claude/skills` are © GreenSock (MIT). All other content: all rights reserved — see [LICENSE](LICENSE).
