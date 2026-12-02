# Legacy URL redirect map

Every public URL of the legacy onyxarmor.com site (snapshot `content/legacy/onyxarmor-2026-11-30.json`,
WordPress sitemap and the static Patrol mini-site) and where it should point on the new site.
GitHub Pages cannot serve HTTP redirects, so this map is applied when the site moves to the
production host (F14) as permanent (301) redirects. New paths use the English locale prefix.

## Products (`/product/<slug>/`)

| Legacy URL              | New URL                     | Note                                             |
| ----------------------- | --------------------------- | ------------------------------------------------ |
| `/product/patrol/`      | `/en/products/patrol/`      |                                                  |
| `/product/eagle/`       | `/en/products/eagle/`       |                                                  |
| `/product/orion/`       | `/en/products/orion/`       |                                                  |
| `/product/apollo/`      | `/en/products/apollo/`      |                                                  |
| `/product/firebird/`    | `/en/products/firebird/`    |                                                  |
| `/product/aethon/`      | `/en/products/aethon/`      |                                                  |
| `/product/ems/`         | `/en/products/ems/`         |                                                  |
| `/product/ffr/`         | `/en/products/ffr/`         | Draft until confirmed; otherwise `/en/fire-ems/` |
| `/product/k9/`          | `/en/products/k9/`          | Draft until confirmed; otherwise `/en/k9/`       |
| `/product/atlas/`       | `/en/products/atlas/`       | Draft until confirmed; otherwise `/en/tactical/` |
| `/product/atlas-ppc/`   | `/en/products/atlas-ppc/`   | Draft until confirmed; otherwise `/en/tactical/` |
| `/product/roc/`         | `/en/products/roc/`         | Draft until confirmed; otherwise `/en/tactical/` |
| `/product/thunderbird/` | `/en/products/thunderbird/` | Draft until confirmed; otherwise `/en/tactical/` |
| `/product/ballistics/`  | `/en/ballistic-panels/`     | Split into one page per panel                    |

## Categories (`/product-category/…`)

| Legacy URL                                   | New URL            |
| -------------------------------------------- | ------------------ |
| `/product-category/le-carriers/`             | `/en/patrol/`      |
| `/product-category/le-carriers/external/`    | `/en/patrol/`      |
| `/product-category/le-carriers/concealable/` | `/en/concealable/` |
| `/product-category/le-carriers/k9/`          | `/en/k9/`          |
| `/product-category/tactical/`                | `/en/tactical/`    |
| `/product-category/tactical/carriers/`       | `/en/tactical/`    |
| `/product-category/tactical/plate-carriers/` | `/en/tactical/`    |
| `/product-category/fire-ems/`                | `/en/fire-ems/`    |
| `/product-category/accessories/`             | `/en/`             |
| `/product-category/uncategorized/`           | `/en/`             |

## Pages

| Legacy URL               | New URL                  |
| ------------------------ | ------------------------ |
| `/`                      | `/en/`                   |
| `/products/`, `/shop/`   | `/en/products/`          |
| `/about-us/`             | `/en/about/`             |
| `/resources/`            | `/en/support/downloads/` |
| `/warranty/`             | `/en/support/warranty/`  |
| `/terms-and-conditions/` | `/en/terms/`             |
| `/privacy-policy/`       | `/en/legal/privacy/`     |
| `/opt-out-preferences/`  | `/en/legal/privacy/`     |
| `/hello-world/`          | `/en/`                   |

## Short links and the Patrol mini-site

| Legacy URL                                                         | New URL                                                         |
| ------------------------------------------------------------------ | --------------------------------------------------------------- |
| `/patrol`, `/patrol/`, `/patrol/index.html`, `/patrol/patrol.html` | `/en/products/patrol/`                                          |
| `/patrol/select-patrol.html`                                       | `/en/products/patrol/`                                          |
| `/patrol/customize-patrol.html`                                    | `/en/configurator/` (the 3D configurator, F10)                  |
| `/tactical`, `/concealable`, `/fire`, `/k9`                        | `/en/tactical/`, `/en/concealable/`, `/en/fire-ems/`, `/en/k9/` |

## Documents

Datasheets and resources move under `/downloads/`. Legacy `/wp-content/uploads/…` PDF links that
agencies may have bookmarked redirect to the matching file listed in `docs/content-checklist.md`.
