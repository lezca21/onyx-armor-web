# Decision log

Short architecture decision records. Newest last. Each entry: decision, then why.

| #   | Decision                                                                                                    | Why                                                                                        |
| --- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| D1  | The site is a static **proposal** on GitHub Pages (`output: 'export'`, `basePath` from env).                | The client reviews a working proposal first; production hosting comes later (F14).         |
| D2  | Public repository, proprietary license, internal documents kept out of git (`docs/internal/`).              | Free GitHub Pages without exposing the benchmark or client notes.                          |
| D3  | Next.js 16 App Router rendered at build time.                                                               | Real HTML for SEO and speed now; server features available later without a rewrite.        |
| D4  | TypeScript pinned to 6.0.x and ESLint to 9.x.                                                               | typescript-eslint supports TS < 6.1; eslint-config-next 16 plugins support ESLint ≤ 9.     |
| D5  | Node 24 LTS (`.nvmrc`).                                                                                     | Node 25 exposes `localStorage` on the server, which breaks browser-detection in libraries. |
| D6  | One animation engine: GSAP (+ Lenis for smooth scroll). No Motion/Framer Motion.                            | Avoid two owners for the same animated property and extra bundle weight.                   |
| D7  | The hero flashlight has two interchangeable renderers (CSS default, WebGL enhancement) behind one contract. | Works everywhere; WebGL only where it is cheap; easy to test (Liskov substitution).        |
| D8  | three.js is used directly for the hero shader; React Three Fiber stays in the configurator app.             | One full-screen quad does not need a React renderer (~40–50 KB saved).                     |
| D9  | Content lives in typed files behind `CatalogRepository`.                                                    | A CMS later is a new adapter, not a refactor (dependency inversion).                       |
| D10 | `NijClaim` is a discriminated union (`verified` / `unverified`); only verified claims render.               | Publishing a wrong certification is a legal risk, not a cosmetic one.                      |
| D11 | Quote submission goes through the `QuoteSubmitter` port; the proposal uses `DemoQuoteSubmitter`.            | No server on Pages; production swaps in an HTTP adapter.                                   |
| D12 | The 3D Patrol configurator stays a separate app and hands its order to `/quote/import/`.                    | It already exists and works; rebuilding it would duplicate months of work.                 |
| D13 | English first; Spanish added in F12 with localized URLs.                                                    | The main buyer is US agencies; bilingual is the differentiator once the core works.        |
| D14 | One PR per task, squash-merged when CI, code review and play test pass.                                     | Small reviewable changes and a clean `main` history.                                       |
