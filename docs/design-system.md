# Divey Design System

This file is the persistent visual source for Divey product screens. Re-read it before creating or redesigning any screen. Add new decisions here as they are approved, without breaking prior criteria.

## Current Approved Reference

- Login reference image: `docs/design/login-reference.png`
- Design source brief: `/Users/joseantoniosalidomoriel/Downloads/Divey_Guia_Diseno_y_Login.md`
- Implemented assets live in `apps/web/public/assets/divey/`.

## Brand Personality

Divey should feel:

- Marine, soft, calm, and trustworthy.
- Specialist and professional for dive centers.
- Warm, premium, ordered, and easy to scan.
- Retro-contemporary and natural/eco-friendly.

Avoid:

- Dominant dark navy.
- Harsh financial-dashboard contrast.
- Electric gradients.
- Heavy shadows.
- Excessive glassmorphism.
- Overloaded form backgrounds.
- Industrial or highly technical iconography.
- Coral/red as a dominant color.

## Palette

Primary marine colors:

- `teal-700`: `#2F7F89`
- `teal-600`: `#3F98A8`
- `teal-500`: `#55A9B4`
- `aqua-400`: `#78C1C8`
- `seafoam-300`: `#A8DAD6`
- `mist-200`: `#D7EDE7`

Warm neutrals:

- `ivory`: `#F7F3EC`
- `cream`: `#EFE8DD`
- `sand`: `#E2D9CC`
- `white-soft`: `#FFFDF8`

Text:

- `text-main`: `#254D56`
- `text-body`: `#426D74`
- `text-muted`: `#6D8A90`

Coral accent:

- `coral`: `#E97863`
- `coral-soft`: `#F0917C`
- `flag-white`: `#FFF8F1`

Coral is a signature accent only. Use it for the dive flag, soft errors, and tiny emphasis details.

## Typography

- Use a rounded modern sans. Current app target: `Manrope`, falling back to system UI.
- Do not reconstruct the Divey logo with text; always use `LogotipoDivey.png`.
- H1 login: 38-44px desktop, weight 800, `text-main`.
- Subtitle: 16-18px, weight 500, `text-body`.
- Labels: 14-15px, weight 700, `text-main`.
- Inputs: 15-16px, weight 500, `text-body`.
- Buttons: 15-16px, weight 700/800.

## Assets

Use these exact asset paths:

- Logo: `/assets/divey/LogotipoDivey.png`
- Right hero background: `/assets/divey/FondoLateral.png`
- Primary CTA background: `/assets/divey/FondoAlargadoBoton.png`
- Cropped primary CTA background for implementation: `/assets/divey/FondoAlargadoBotonCropped.png`
- Dive flag separator: `/assets/divey/Separador.png`
- Coral emblem: `/assets/divey/CirculoCoral.png`
- Favicon source: cropped coral emblem generated from `/assets/divey/CirculoCoral.png`; exported favicon assets live in `/assets/divey/favicons/` and the active Next icons live in `apps/web/src/app/`.

Rules:

- Preserve image proportions.
- Do not recolor logo assets with CSS.
- Use waves as the main visual motif, but avoid adding waves to every component.
- Use the dive flag only as a subtle signature, not a repeated background.
- Use the coral emblem for badges, registration cards, and small brand anchors.

## Radii, Borders, Shadows

- Inputs: 16px.
- Buttons: 16-18px.
- Cards: 22-24px.
- Exterior shells: 28-32px.
- Soft border: `#C8DCD8`.
- Focus border: `#55A9B4`.
- Soft shadow: `0 18px 45px rgba(47, 127, 137, 0.10)`.
- Card shadow: `0 10px 30px rgba(47, 127, 137, 0.08)`.

Avoid hard black/gray borders and heavy drop shadows.

## Login Screen Rules

Desktop layout:

- Split 50/50.
- Left panel: functional login form on warm ivory.
- Right panel: full-height illustrated marine hero using `FondoLateral.png`.
- Keep the functional order:
  1. Logo.
  2. `Accede a tu centro`.
  3. Description.
  4. Email.
  5. Password.
  6. Remember session / forgot password.
  7. Primary `Entrar`.
  8. Secondary `Usar código OTP`.
  9. Registration card.
  10. Optional floating coral badge.

Login form:

- Form wrapper target width: about 520px.
- Logo width: 140-155px on desktop.
- Inputs: 58px high, warm translucent background, teal focus ring.
- Primary button: 60px high, use cropped `FondoAlargadoBotonCropped.png` as background so the teal pill fills the full control.
- Secondary OTP button: 58px high, outline, teal text.
- Registration card: coral emblem at left, soft warm card, outline button.
- Floating coral badge: optional desktop-only brand anchor. It may be raised above local dev overlays and should be hidden on mobile if it can cover form content.

Right hero:

- Center content over `FondoLateral.png`.
- Order: coral emblem, large logo, `Separador.png`, descriptive copy.
- Hero copy must remain centered and calm.

Responsive:

- At desktop/tablet widths, keep split if space allows.
- At mobile widths, stack with form first and compact/remove hero if necessary.
- Text and controls must not overlap or overflow.

## OTP Screen Rules

- Reuse the same split auth shell and right hero as login.
- Left panel content must be horizontally and vertically centered in the left half.
- Keep OTP form width compact, around 440-480px, with centered heading copy.

## Admin App Shell Rules

- The private app dashboard shell uses `app-bg` (`#F5FAFC`) as the central content background. Prefer the subtle vertical gradient `#F8FCFD` to `#EEF7FA` for the content area.
- Admin app text colors:
  - `app-text-primary`: `#0F2F3D`
  - `app-text-secondary`: `#4F6674`
  - `app-text-muted`: `#8BA1AB`
- Admin app brand colors:
  - `app-divey-teal`: `#1B8A96`
  - `app-divey-teal-dark`: `#0E6672`
  - `app-divey-aqua`: `#8EDAD6`
  - `app-divey-aqua-light`: `#DDF5F1`
  - `app-divey-mint`: `#C8EEE7`
  - `app-divey-coral`: `#F47C61`, accent only.
- Admin app borders:
  - `app-border-soft`: `#DDE9EC`
  - `app-border-subtle`: `#E8F0F2`
  - `app-border-active`: `rgba(27, 138, 150, 0.25)`
- The sidebar background uses the approved aqua/mint gradient:
  `radial-gradient(circle at 20% 0%, rgba(255,255,255,0.82) 0%, rgba(255,255,255,0) 38%), linear-gradient(180deg, #D9F4F1 0%, #B6E7E2 48%, #95D8D1 100%)`.
- Sidebar may include a very subtle decorative bottom wave inside the sidebar background.
- Sidebar active menu items use translucent white `rgba(255,255,255,0.88)`, `#0E6672` text, 12px radius, and soft menu shadow. Active subitems use `rgba(255,255,255,0.72)`.
- The header uses translucent white (`rgba(255,255,255,0.94)`), blur, border `#E3EDF0`, and `0 1px 0 rgba(15,47,61,0.03)` shadow.
- Dashboard cards use white backgrounds, `#DDE9EC` borders, 18px radius, and `0 22px 50px rgba(20,75,90,0.07), 0 4px 14px rgba(20,75,90,0.04)`.
- Table headers use `linear-gradient(180deg, #FAFDFE 0%, #F2F8FA 100%)` with `#315866` header text; table badges use pastel success/warning/error colors.
- Use the provided Divey logo asset in app navigation: `/assets/divey/LogotipoDiveyTransparent.png`.
- Do not show TailAdmin branding in the worked-on app. The untouched TailAdmin reference remains available separately on local port `3002`.
- Remove marketing/upgrade template widgets from the app shell unless they are replaced by Divey-specific product content later.
- Create/add actions use the standardized circular icon-only `+` button from `apps/web/src/components/common/AddIconButton.tsx`. Use translated `aria-label`/`title` text for accessibility, but keep the visible control as the compact teal circular plus.
- Form submit actions such as `Guardar` must be placed after the form fields, inside the form/card footer area and aligned to the right when appropriate. Do not place submit/save buttons in the top header of a form.
- Date fields in forms use the standard TailwindAdmin `DatePicker` component, preserving the right-side calendar icon and standard input border/focus treatment.
- Bounded color palette fields use the shared collapsed `ColorPicker` pattern: show only the selected color by default, expand the full palette on click, and collapse again immediately after selection.
- Action feedback uses the shared toast system backed by the TailAdmin short `Alert` variants: `success` for completed actions and `error` for failed actions. Toasts appear bottom-center, slide in from the bottom, and auto-dismiss after 2 seconds. Success toasts always use `¡Hecho!` as the first line and a complete second-line sentence describing the completed action, for example `La tarifa se ha editado correctamente`.

## Responsive App Rules

- Build responsive behavior with CSS layout primitives, breakpoints, container constraints, and flexible sizing. Do not drive layout by ad hoc `isMobile` viewport checks in React state.
- The app shell uses a mobile drawer sidebar below the sticky header and the desktop persistent sidebar from the `lg` breakpoint upward.
- Mobile navigation controls must be real buttons with `aria-controls`, `aria-expanded`, touch-safe 44px hit targets, and translated accessibility labels.
- Main content must avoid horizontal overflow: use `min-width: 0`, responsive padding, `max-width: 100%`, and `overflow-x` only as a last-resort escape for genuinely wide data.
- CRUD list screens should render scannable record cards on small screens and switch to data tables from the `md` breakpoint upward.
- Modals render as bottom sheets on small screens and centered dialogs on larger screens. They must respect `100dvh`, safe scrolling, Escape close, and touch-safe close controls.
- Toasts stay bottom-center with safe-area spacing so they do not collide with mobile browser controls.

## Future Screen Rule

When building a new screen:

1. Inspect the original TailwindAdmin template for structural components.
2. Apply Divey colors, typography, radii, soft borders, and marine warmth from this document.
3. Reuse Divey assets only when they add meaning; do not decorate every section.
4. Add any new approved visual rule to this file.
