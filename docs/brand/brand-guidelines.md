# DAEDORYX Brand Guidelines

Status: **Working document, implementation baseline.** The visual concept was approved
in conversation; the copy below consolidates the latest agreed direction but has not
been individually ratified sentence-by-sentence by the founder. Treat any change to
tagline, positioning or deployment-claim wording as a **material change requiring
review**, not a routine copy edit.

Source handoff: `daedoryx-brand-handoff/BRAND-HANDOFF.md` (2026-11-29), reference art
in `daedoryx-brand-handoff/references/` (not committed to this repo — internal design
assets, kept out of the public repository per `docs/publication-gates.md`).

## 1. Brand positioning

- **Brand name:** DAEDORYX (wordmark); "Daedoryx" in prose.
- **Product category:** Sovereign Enterprise AI Platform.
- **Product concept:** Enterprise AI. All in one box.
- **Official tagline:** Sovereign intelligence. Secure autonomy.
- **Brand promise:** Your intelligence. Your data. Your control.
- **Marketing headline:** Own your intelligence. Control your future.
- **Dual-security proposition:** Protect the enterprise. Secure the agents that operate it.

Daedoryx is a unified enterprise AI platform concept: models, enterprise knowledge and
memory, agents, orchestration, automation, security, governance and observability in
one architecture. "AI in a Box" means an integrated deployable stack, not exclusively a
physical appliance. Do not frame Daedoryx as only an AI gateway, an agent orchestration
tool, a cybersecurity tool, a chatbot, or a hardware vendor.

## 2. Four brand and architectural principles

1. **Sovereign by design.** Your intelligence stays within the boundaries you define.
2. **Secure by default.** Security is built into the operating architecture, not added afterward.
3. **Autonomous by design.** Agents are designed to reason and act within defined authority.
4. **Governed by policy.** Identity, permissions, policy, approvals and evidence constrain execution.

These are design objectives, not claims that every control is currently implemented.

**Do not use "Autonomous by default"** — it implies unrestricted action and was
explicitly rejected during this rebrand (an earlier draft used it live on the hero and
in `og:title`; both were replaced). Do not collapse data sovereignty into data residency
alone.

## 3. Visual identity

### Symbol

Three interlocking geometric ribbons (light mint, mid teal, deep teal) around a central
cube, inside an asymmetrical hexagonal silhouette. The cube represents enterprise
intelligence / AI in a Box; the surrounding geometry represents protection, governed
autonomy and evolution. **Do not introduce shields, padlocks, generic brain icons,
circuit-board stock art, or rising bar charts.** No new symbol concept without approval.

### Source of truth and construction method

The canonical visual reference is the handoff's `approved-brand-board.png` (a raster,
not a vector master). Current repo assets were produced by **color-layer tracing** of
that raster with `potrace` (one closed path per ribbon color), not by hand-drawn vector
geometry and not by embedding the raster. This preserves the approved silhouette
faithfully but means edges follow the raster's original compression/anti-aliasing
rather than hand-cut bezier curves — acceptable for web use at the sizes below, but if a
true hand-vectorized master is produced later, these files should be replaced and this
document updated.

### Assets (this repository)

| File | Purpose |
|---|---|
| `assets/daedoryx-mark.svg` | Standalone symbol, transparent background. |
| `assets/daedoryx-logo.svg` | Horizontal symbol + wordmark lockup, dark-background variant (white wordmark). Primary lockup; used in header/footer across the whole site. |
| `assets/daedoryx-logo-light.svg` | Same lockup, light-background variant (dark navy wordmark). Not yet used anywhere live; kept for print/light contexts if needed. |
| `assets/favicon-32.png`, `favicon-64.png` | Raster favicons rendered from the vector mark. |
| `assets/apple-touch-icon.png` (180×180), `assets/icon-512.png` | App/manifest icons rendered from the vector mark. |
| `favicon.svg` | Vector favicon (rounded dark square + mark), primary favicon reference. |
| `social-card.svg` | Open Graph / social preview image; symbol embedded in the existing decorative ring composition. |

No tagline-lockup variant (`daedoryx-logo-tagline-*.svg`) or monochrome variant
(`daedoryx-mark-mono-*.svg`) exists yet — not produced in this pass. The hero's tagline
line is live HTML/CSS text (`.hero-tagline`), not baked into a logo asset, so it stays
editable and accessible to screen readers/search engines.

### Palette

| Token | HEX | Use |
|---|---|---|
| brand-primary | `#74E6ED` | Principal mint-teal accent |
| brand-highlight | `#A5FBFF` | Ice mint, light accent |
| brand-deep-teal | `#2B7E8E` | Supporting teal, depth |
| brand-electric | `#8FF4FF` | Secondary luminous mint (reserved; not yet used as a distinct token in CSS) |
| brand-background | `#080D16` | Base dark theme |
| brand-surface | `#0A111E` | Dark surfaces |
| brand-white | `#FFFFFF` | Dark-theme wordmark and headings |
| brand-violet | `#B8AAFF` | Optional secondary UI accent, not primary logo |

These are the values used for the new logo vectors and `.hero-tagline` color. They were
not re-audited against every existing CSS custom property in `styles.css`; a full token
centralization pass has not been done in this rebrand.

### Minimum sizes and usage

- Symbol legible from 16–32px (used at 24–32px in header/footer in this build).
- Use the tagline-free lockup (`daedoryx-logo.svg`) in compact navigation — this is the
  only lockup currently wired into the site.
- SVGs ship with a tight `viewBox`, no external assets/scripts, no embedded raster.

## 4. Verbal identity / copy rules

- Prefer **"designed to"**, **"intended to"**, **"target architecture"**, and **"subject
  to technical validation"** for anything not independently verified.
- Never invent certifications, customer results, partnerships, production readiness,
  compliance claims or security guarantees.
- Keep existing early-stage disclaimers, simulated-telemetry labels and illustrative ROI
  notices intact when editing nearby copy.
- Deployment-mode claims must stay mapped to verification status (see `docs/publication-gates.md`
  and `docs/security-control-matrix.md`). Do not claim any mode is fully air-gapped,
  breach-proof, or free of external dependencies without evidence.
- `robots: noindex,nofollow` stays set until public launch is explicitly authorized —
  do not remove it as a side effect of a copy or brand change.

## 5. What changed in this rebrand pass (2026-11-29)

- Replaced the old header/footer SVG+text brand mark with the new vector lockup
  (`assets/daedoryx-logo.svg`) everywhere it appears: `index.html`, `present.html`,
  `demo.html`, `privacy.html`, `es/index.html`, `es/privacy.html`.
- Regenerated favicon, apple-touch-icon, 512px icon and `site.webmanifest` from the new
  vector mark; updated `social-card.svg`'s embedded icon.
- Replaced the previous tagline **"Autonomous by design. Governed by default."**
  (found live in the hero `<h1>` and in `og:title`) with the approved
  **"Sovereign intelligence. Secure autonomy."** — this was a direct conflict between
  the handoff's own reference board image (which used the old tagline) and the
  handoff's text (which explicitly forbids it); the operator confirmed the text version
  as authoritative.
- Added two new sections: "Value proposition" (`#value-proposition`) and "Sovereignty"
  (`#sovereignty`), matching the handoff copy.
- Rewrote the dual-security section headline/body, the six platform-capability cards,
  the closing CTA, and site metadata (title/description/og:title/og:description) to
  match the handoff.
- Added a fourth deployment card, **Daedoryx Appliance**, explicitly labeled
  `CONCEPT / NOT YET SPECIFIED` — it is a proposed form factor, not a shipping product.
- Mirrored every text change into `app.mjs`'s `spanish` dictionary (client-side language
  toggle) and into `es/index.html`'s static markup (previously shipped literal English
  fallback text in several `data-t` spans; now shows correct Spanish before JS runs).

## 6. Known gaps / not done in this pass

- No independent design or brand review of the traced vector output beyond automated
  visual comparison against the source board during construction.
- No `daedoryx-logo-tagline-*.svg` or monochrome mark variants.
- No full palette-token centralization in `styles.css`.
- `brand-electric` (`#8FF4FF`) is specified but not wired to a distinct CSS custom
  property.
- Per `docs/publication-gates.md`: **"No agent should self-approve its own
  implementation."** This PR was authored and merged by the same agent at the explicit,
  repeated instruction of the repository operator, without a separate independent
  reviewer. That gate was knowingly bypassed by operator decision, not satisfied.
- Deployment-mode claims, "AI in a Box" local-operation framing, and the Appliance
  concept remain unverified per `docs/publication-gates.md` and `docs/security-control-matrix.md`
  — commercial availability, hardware packaging and air-gap properties are not confirmed.
