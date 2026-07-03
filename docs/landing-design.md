# Divey Landing Design

This file tracks the current landing implementation and design source of truth.

## Current Source

- First artboard with header: `/Users/joseantoniosalidomoriel/Downloads/ChatGPT Image 1 jul 2026, 08_32_40.png`
- Second artboard with footer: `/Users/joseantoniosalidomoriel/Downloads/ChatGPT Image 1 jul 2026, 08_32_46.png`
- Implemented static assets:
  - `apps/landing/public/design/landing-01.png`
  - `apps/landing/public/design/landing-02.png`
- Extracted production assets live in `apps/landing/public/assets/`.

## Implementation Rule

- The current landing must remain faithful to the provided artboards.
- Do not invent new copy, sections, icons, photos, colors, or layout details without explicit approval.
- The landing must be a functional, responsive, code-native website. Do not ship the full artboards as the page UI.
- Use extracted/generated assets only for complex visual pieces such as product mockups, photos, illustrations, and decorative banners.
- CTAs must remain interactive. Current local behavior opens a simulated email capture modal and links to the app registration continuation route.
