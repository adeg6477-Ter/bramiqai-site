# BramiqAI — Frontier Marketing Experience / Pre-production design review

**Branch:** `redesign/bramiq-ui-v2`  
**Status:** Draft, not approved for production.  
**Production:** No deployment, no merge. Existing domain, `CNAME`, business descriptions, functional links, calculations and existing `logo.svg`/`favicon.svg` preserved.

## Creative proposition

BramiqAI makes infrastructure evidence legible. The design establishes a deliberate contrast: deep evergreen analysis in the opening, bright mineral-neutral editorial chapters for explanation, and real data surfaces rather than invented AI-output ornament.

The visual system draws selectively on: Linear (type hierarchy, economical navigation, high precision); Vercel (technical storytelling and careful whitespace); Stripe (editorial credibility and interactive clarity); Palantir (dense analytical arrangements); Electricity Maps (explicit grid and evidence provenance); Anduril (hardware-first infrastructure framing); Anthropic (calm understated typography). Inspirations are principles, not copies. A separate **actual Chromium comparison** now records all seven reference homepages at desktop and mobile sizes (14 successful HTTP captures). See `docs/FRONTIER_REFERENCE_BENCHMARK.md` for the measured reference observations, screenshot artifact, and caveats about dynamic animation and cookie overlays.

## Implemented components

- Original untouched BramiqAI logo used directly from `logo.svg` in header/footer and from same source in product preview. SHA-256 `ef24e2fddc41c9c511ebd781b710ca4210d8061f68008dc1373d1700f3185aba`.
- Original `favicon.svg` linked, unchanged.
- `assets/frontier.css`: hierarchy, palette, responsive layout, brand-compatible motion, graphics framing, reduced-motion support.
- `assets/frontier.js`: real accessible mobile menu control, Escape to close, no dead interaction.
- `assets/infrastructure-systems.svg`: original labelled conceptual infrastructure data flow (grid input / power train / computing / cooling / evidence), with motion disabled for reduced-motion settings.
- Existing hero power chart, source citations, public product preview and existing demo graphics remain; these are explicitly examples where applicable.
- Industrial photography chapter credited to Unsplash and labelled **illustrative, not a customer facility**.

## Palette and typography

| Role | Color |
| --- | --- |
| Brand original pine | `#0D4135` |
| Deep evergreen canvas | `#17291F` |
| Editorial limestone | `#FBFCF8` |
| Pale mint signal | `#AAD7C2` |
| Mineral edge | `#DCE2D8` |
| Technical gold | `#F3C25B` |

Inter/Helvetica fallback. Editorial headings use restrained ~0.52–0.57 weight and negative tracking. Data remains tabular where suitable. Borders and dividers communicate groups; shadows and large rounded cards are deliberately minimized.

## Actual browser testing

The GitHub Actions workflow `frontier-qa.yml` runs on changes and draft PRs and uploads fullPage Chromium screenshots at 1920×1080, 1440×900, 1280×800, 1024×768, 768×1024, 390×844 and 375×812. Automated assertions cover original logo load, custom SVG, responsive overflow, mobile menu, ticker controls and reports tabs. It also performs WCAG 2.2 AA tagged axe-core checks and Lighthouse baseline capture.

**Do not claim WCAG 2.2 AA conformance or a Lighthouse target from automated testing alone.** Read the actual `report.json` and Lighthouse audit, address violations, and conduct human keyboard/screen-reader review.

## Known limitations / release gate

- The photo is an external Unsplash asset and requires availability, appropriate attribution and explicit license revalidation prior to production.
- Actual authenticated customer workflows are in `bramiq-core` and must be staged with appropriate non-production identities, data and permissions.
- Public statistics and regulatory descriptions remain inherited product content and need a fact/source/legal review before launch.
- Automated desktop/mobile Chromium captures of seven reference websites have been performed. Complete manual walkthroughs of their interactive and animated elements, three independent creative approvals and qualitative client evaluation are still to be completed; do not treat CI screenshots as those approvals.
- Core app must land in step with this site for design consistency.
- No production deployment without separate user approval and rollback plan.

## Rollback

This change is scoped to the isolated redesign branch. Rejecting or closing the draft PR leaves the production `main` branch and domain unaffected. After eventual approval, maintain prior production commit for immediate revert.
