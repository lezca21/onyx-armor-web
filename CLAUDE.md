# CLAUDE.md — Onyx Armor website proposal

## What this is

A navigable **design proposal** for a new Onyx Armor website (body armor manufacturer, Miami, FL).
It is a static site published on GitHub Pages. If Onyx approves it, it moves to their own domain
with a server (see `docs/production-handoff.md`, phase F14).

Goal: an agency buyer verifies NIJ certification, finds the right model and requests a quote in
**3 clicks or fewer**, on a site that feels premium (editorial layouts, a 3D vest hero, the vest
kept on one side of the page while scrolling).

## Non-negotiable content rules

- **Never invent data.** NIJ levels, model numbers, weights, figures, testimonials and agency names
  come only from Onyx sources (current site, datasheets) and are marked with their source.
- A ballistic claim is shown only when `NijClaim.status === 'verified'` (checked against the NIJ
  Compliant Products List). The production build fails otherwise.
- Never use the word "bulletproof" as a label; use the level + standard ("IIIA · NIJ 0101.06").
- The quote form is **demo only**: it never sends data anywhere and says so.
- The proposal is `noindex` and shows a "Design proposal — not the official Onyx Armor website" notice.
- No local paths, personal data, emails or secrets in committed files.

## Stack

Next.js 16 (App Router, `output: 'export'`) · React 19 · TypeScript 6 strict · Tailwind 4 ·
GSAP 3 + @gsap/react + Lenis · three.js (3D vest, loaded lazily) · next-intl · Zustand · React Hook Form +
Zod · Radix UI · Vitest + Testing Library · Playwright + axe · Lighthouse CI. Node 24 (`.nvmrc`).

## Architecture (SOLID)

- `src/domain` — types, Zod schemas, pure rules and ports (`domain/ports`). No React/Next imports.
- `src/infrastructure` — adapters (`StaticCatalogRepository`, `DemoQuoteSubmitter`) wired in `container.ts`.
- `src/features/<feature>` — UI + hooks per feature. `src/components/ui` — design system.
- `src/lib/motion/gsap.ts` — the only module that imports and registers GSAP/Lenis.
- `three` is imported only inside `**/webgl/**` folders and loaded lazily.
- Links and routing only through `@/i18n/navigation`.
- Pages are thin: they compose features and read data through ports.
  These boundaries are enforced by ESLint `no-restricted-imports`.

## Animation rules (GSAP skills in `.claude/skills/gsap-*`)

Register plugins once; `useGSAP({ scope })` in client components; `contextSafe` for handlers;
`gsap.matchMedia()` for breakpoints and `prefers-reduced-motion`; animate transforms/`autoAlpha`;
`quickTo` for pointer followers; refresh ScrollTrigger and run SplitText after `document.fonts.ready`;
Lenis driven by `gsap.ticker` with `lagSmoothing(0)` and disabled under reduced motion.
WebGL rules live in `.claude/skills/webgl-onyx`.

## Workflow

- One GitHub issue per task, grouped by milestone (feature). Branch `t<feature>.<n>-<slug>`.
- Conventional Commits in English. One PR per task, squash-merged after: CI green,
  `/code-review` of the diff, and a play test (UI tasks) on desktop 1440px and mobile 375px.
- Approval = PR comment "✅ Approved — review + play test" + label `approved`.
- Code, commits, issues, PRs and docs in English.

## Commands

- `npm run dev` — dev server · `npm run build` — static export to `out/`
- `npm run check` — typecheck + lint + unit tests · `npm run test:e2e` — Playwright on the export
- Play-test overrides: `?motion=reduce`, `?vest=poster|webgl` (3D vest renderer).
