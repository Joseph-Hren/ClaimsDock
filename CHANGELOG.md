# Changelog

All notable changes to the ClaimsDock component library are documented here.
Format loosely follows [Keep a Changelog](https://keepachangelog.com/), versioned per
[Semantic Versioning](https://semver.org/). Note this tracks the *component library and its
Storybook* specifically, not the ClaimsDock application as a whole — the full session-by-
session build history for the app itself lives in `build-log/build-log.html`.

## [Unreleased]

## [1.0.0] - 2026-08-23

Initial stable snapshot of the component library and its Storybook — every component
documented here already shipped in the live app; this is the point the library itself
became a distinct, versioned, browsable artifact.

### Added

- Every design-system atom: Button, Checkbox, Badge (Status/Severity/Confidence), SlidingToggle,
  ChatButton, Pagination, Popover, LegendIcon, Modal, LoadingToast, and both icon sets
  (Chrome, Badge).
- Claim-data components: MiniCard, StatTiles, ClaimsCard, each demonstrated against one real,
  auto-approved claim from a live Pipeline run rather than fabricated data.
- Full token/theme support in Storybook itself — all six Style × Theme combinations,
  switchable live via a toolbar control, reading the exact same `tokens.css` the real app uses.
- Autodocs with "Show code" for every component, plus an Overview page documenting the token
  architecture with live color/radius/type swatches.
- Accessibility checks via `@storybook/addon-a11y` on every story.
- Deployment to GitHub Pages via GitHub Actions on every push to `main`.

### Known gaps

- `SlidingToggle` uses the ARIA Tabs pattern (`role="tablist"`/`role="tab"`) but doesn't yet
  implement the pattern's expected arrow-key navigation between tabs — each tab is still
  individually reachable via Tab+Enter, just not via arrow keys.
