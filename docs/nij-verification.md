# NIJ Compliant Products List verification

Every ballistic or stab claim on the site must match a listing on the NIJ Compliant Products List
(CPL), published by the Criminal Justice Technology Testing and Evaluation Center (CJTTEC).
Checked on **2026-11-30** (re-check before any production launch).

Lists consulted:

- NIJ 0101.06 ballistic CPL — https://cjttec.org/cpl-ballistic-armor-06/
- NIJ 0101.07 ballistic CPL — https://cjttec.org/cpl-ballistic-armor-07/
- NIJ 0115.00 stab CPL — https://cjttec.org/cpl-stab-armor/

## Listed company: Onyx Protective Group, Inc (7359 NW 34 St, Miami, FL 33122)

### NIJ 0101.06 — soft armor (all side opening, sizes C1–C5, 5-year warranty, status Active)

| Model       | Level | Gender  | Product on the site                                                           |
| ----------- | ----- | ------- | ----------------------------------------------------------------------------- |
| PL-IIIA-01  | IIIA  | Male    | PRO-AIR IIIA                                                                  |
| PLF-IIIA-01 | IIIA  | Female  | PRO-AIR IIIA Female                                                           |
| PL-II-01    | II    | Male    | PRO-AIR II                                                                    |
| PLF-II-01   | II    | Female  | PRO-AIR II Female (datasheet prints "PFL-II-01"; the CPL designation is used) |
| PAX-II      | II    | Male    | PAX-II                                                                        |
| ARGUS       | IIIA  | Male    | ARGUS                                                                         |
| PHOENIX     | IIIA  | Neutral | Not on the current site (offered in the configurator)                         |
| STRYX       | IIIA  | Male    | Not on the current site                                                       |
| 2/18F       | II    | Female  | Not on the current site                                                       |

Hard armor listed for the same company: LON-III-P (III, single curve, Active),
EVH-SA-300++S (III, single curve, Active), DURUS 8000 (III, Inactive). Not on the current site.

### NIJ 0101.07

No Onyx listing as of the check date. The site must not claim 0101.07 certification.

### NIJ 0115.00 — stab

| Model   | Level   | Product on the site     |
| ------- | ------- | ----------------------- |
| PS-2-02 | Level 2 | SPIKE II                |
| PS-2-03 | Level 2 | Not on the current site |

The SPIKE datasheet also names SPK-1 and SPK-2, which are **not** listed for Onyx: those two models
stay unverified and are not published.

## How a claim becomes `verified`

1. Find the model under "Onyx Protective Group, Inc" on the list for its standard.
2. Record the list URL and the check date in the product's `nij` field.
3. Only then set `status: 'verified'`; the build rejects published panels without it.
