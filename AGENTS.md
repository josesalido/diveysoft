# Divey Project Instructions

## Persistent Context

- Product name: Divey.
- Product: SaaS for dive centers in Spain.
- Private app domain: `app.diveysoft.com`.
- Public/marketing domain: `diveysoft.com`, deferred.
- Platform owner email: `hola@diveysoft.com`.
- Environments for now: local only. Production deploy, DNS, remote Supabase, Vercel, and real Stripe setup are deferred.
- Runtime target: Node.js 24.
- Package manager: pnpm.

## Repository Layout

- `_templates/tailwind-admin-nextjs` is the original TailwindAdmin Next.js template reference.
- Do not edit `_templates/tailwind-admin-nextjs`.
- Before implementing UI, inspect `_templates/tailwind-admin-nextjs` for comparable pages/components and reuse its layout/design patterns.
- Before implementing or redesigning any UI screen, read `docs/design-system.md` and apply the persistent Divey brand criteria there.
- The deployable/worked-on frontend app lives in `apps/web`.
- Future Vercel deployment should point at `apps/web`, not at the template folder.

## Local Infrastructure

- Use Supabase local through Supabase CLI and Docker Desktop.
- Do not ask the user to manually run a single Supabase container.
- Expected command flow: `pnpm supabase:start` or equivalent Supabase CLI command.
- Stripe is base technical scaffolding only for now.
- Future billing model: fixed monthly subscription per dive center, with a one-month trial after registration.

## First Milestone Scope

Implement the private SaaS foundation:

- Authentication screens.
- Private dashboard and application layout.
- Users.
- Roles and permissions.
- General settings.
- Fiscal settings.
- Base Stripe billing integration.
- Owner/internal backend.
- Multi-tenant database model.
- Supabase RLS and security helpers.
- Basic audit trail.

Do not implement yet:

- Public landing page.
- Real bookings.
- Customers/divers.
- Courses.
- Theory training.
- Equipment.
- Instructors.
- Operational documents.
- Online booking engine.
- Complete invoicing.
- Complete VeriFactu/TicketBAI.
- Mobile app.

Promoted into active scope after explicit user request:

- Boats.
- Customers, check-in, and signed documents.

## Working Rules

- Re-read this file after context compaction, before resuming work, or before making architectural decisions.
- Keep this file updated when important project decisions change.
- Keep the progress log below current enough that work can resume after context compaction.
- Prefer small, traceable changes and verify them with commands before handing off.
- Use English for technical identifiers: frontend route paths, API paths, database names, field names, storage buckets, env vars, and internal keys.
- Keep visible interface text in language files such as `apps/web/src/i18n/es.ts`; UI components should consume keys instead of hardcoded copy.
- Do not use native browser dialogs such as `window.confirm` for app workflows; use product modals/dialogs.
- Deletion confirmation modals must use generic copy without echoing the entity name, label, or a visual card for the entity being deleted.
- Primary create and save buttons must use generic labels (`Nuevo`, `Guardar`) instead of repeating the entity name.
- Create/add actions that would be labeled `Nuevo` or `Añadir` must use the standardized circular icon-only `+` button from `apps/web/src/components/common/AddIconButton.tsx`. Keep the visible control icon-only and provide the translated action text through `aria-label`/`title`.
- Button labels must use sentence case in Spanish: first letter uppercase and the rest lowercase, unless a proper noun, acronym, or brand requires otherwise.
- Form submit/save buttons must be placed after the form fields, inside the form/card footer area. Do not put save buttons in the top header of a form.
- Screen action feedback must use the shared toast system, backed by TailAdmin short `Alert` variants: success for completed actions and error for failed actions. Toasts appear bottom-center, slide in from the bottom, and auto-dismiss after 2 seconds. Success toasts always use `¡Hecho!` as the first line and a complete second-line sentence describing the completed action, for example `La tarifa se ha editado correctamente`.
- Store configuration lives under visible menu `Config. Tienda` with English technical routes under `/store-configuration/*`. Products can use category-defined custom fields; at most one selectable custom field can determine price. Do not model multi-field price combinations unless explicitly requested.
- Do not handcraft new SVG icons for product UI. Prefer existing TailwindAdmin template icons first; otherwise use a standard React icon library. Current standard for new app UI icons is `lucide-react`.
- In user/person/staff listings, show the person avatar before or next to the name to improve visual scanning. Use the shared `PersonAvatar` component so photos and generated initials remain consistent.
- Date fields in application forms must use the standard TailwindAdmin `DatePicker` component from `apps/web/src/components/form/date-picker.tsx`, with the calendar icon on the right, instead of native `type="date"` inputs.
- Responsive behavior must be mobile-first and CSS-driven. Do not introduce ad hoc `isMobile` viewport state to choose layouts; use breakpoints, container constraints, flexible grids, and component variants. CRUD list screens should provide mobile record cards and desktop tables. Modals should behave as bottom sheets on small screens and centered dialogs on larger screens.
- The local web dev server must be reachable from other devices on the LAN for phone testing. `apps/web` runs Next on `0.0.0.0:3000`, and `apps/web/next.config.ts` allows local IPv4 development origins.

## Progress Log

- 2026-06-30: Read the project brief from `/Users/joseantoniosalidomoriel/Downloads/codex_instructions_diving_saas_tailwindadmin.md`.
- 2026-06-30: Confirmed repo was empty except `.git`.
- 2026-06-30: Confirmed local tooling: Node `24.14.0`, pnpm `11.7.0`, Docker `29.4.3`, Supabase CLI available through `npx supabase` as `2.109.0`.
- 2026-06-30: Downloaded TailwindAdmin Next.js template into `_templates/tailwind-admin-nextjs` as immutable UI reference.
- 2026-06-30: Created pnpm workspace with deployable app in `apps/web`.
- 2026-06-30: Installed dependencies with pnpm and approved only `sharp` and `unrs-resolver` build scripts.
- 2026-06-30: Fixed lint/build issues in the copied app only; `_templates/tailwind-admin-nextjs` remains untouched.
- 2026-06-30: Initialized Supabase local config and successfully started the local Supabase stack. Local Studio is `http://127.0.0.1:54323`; API is `http://127.0.0.1:54321`; DB is `postgresql://postgres:postgres@127.0.0.1:54322/postgres`.
- 2026-06-30: Added `.env.example` and ignored local app env at `apps/web/.env.local`.
- 2026-06-30: Added local development notes in `docs/local-development.md`.
- 2026-06-30: Verified `pnpm lint` and `pnpm build` pass.
- 2026-06-30: Started Next dev server with `pnpm dev`; app is available at `http://localhost:3000`.
- 2026-06-30: Browser-verified `http://localhost:3000` loads without runtime error and renders the TailwindAdmin sidebar/dashboard.
- 2026-06-30: Decided local root `/` is the private app login screen, not the future marketing landing. Future public landing remains out of scope.
- 2026-06-30: Moved the copied TailwindAdmin dashboard route from `/` to `/dashboard`.
- 2026-06-30: Implemented Divey auth skeleton: login at `/` and `/signin`, registration email modal with simulated email link to `/register/continue`, OTP simulation at `/otp`, and password recovery skeleton at `/forgot-password`.
- 2026-06-30: Verified auth routes with Chrome DevTools fallback after in-app browser automation became unreliable; `/`, registration link, `/register/continue`, `/otp`, and `/dashboard` loaded as expected.
- 2026-06-30: Added persistent Divey visual criteria in `docs/design-system.md`; future UI work must read it before implementation.
- 2026-06-30: Generated Divey favicon assets from the circular coral emblem and installed them in `apps/web/src/app/` plus `apps/web/public/assets/divey/favicons/`.
- 2026-07-01: Installed dependencies for the untouched TailwindAdmin template and started it as a reference-only frontend on `http://localhost:3002`. Keep Divey app work on `http://localhost:3000`; reserve `3001` for the future API.
- 2026-07-01: Created landing app in `apps/landing`, served locally on `http://localhost:3003`.
- 2026-07-01: Rebuilt the landing from the initial full-artboard prototype into a functional responsive code-native page with extracted/generated visual assets, interactive CTAs, and a simulated email registration modal. Do not ship the supplied full-page artboards as the page UI. See `docs/landing-design.md`.
- 2026-07-01: Updated `apps/web` admin shell: replaced TailAdmin sidebar/header logos with the provided Divey logo, removed the TailAdmin upgrade widget, and set app content background to Divey ivory.
- 2026-07-01: Applied the approved Divey app palette from the supplied dashboard reference: aqua/mint sidebar gradient, translucent active menu cards, softened white header, warmer main background, rounded cards, green table header, and pastel badges.
- 2026-07-01: Updated the admin app palette variant to a cleaner SaaS background: content gradient based on `#F5FAFC`, cleaner white header, cooler `#DDE9EC` borders, lighter aqua/mint sidebar gradient, subtle sidebar bottom wave, white cards, and cooler table header.
- 2026-07-01: Updated the app sidebar to a single untitled Spanish menu block and added `Configuración > Usuarios`.
- 2026-07-01: Added the initial users settings screen, now routed as `/settings/users`, with columns for nombre, apellidos, rol, último acceso, and activo/inactivo. Documented the section in `docs/sections/users.md`.
- 2026-07-01: Updated users table to show an avatar column and a merged `Usuario` column. User avatars can be photos or generated initials; initials are documented in `docs/sections/users.md`.
- 2026-07-01: Added `RRHH` sidebar section above `Configuración`, with static list screens now routed as `/hr/staff` and `/hr/positions`; added `/settings/roles`. Documented `Personal`, `Cargos`, and `Roles` in `docs/sections/`.
- 2026-07-01: Added Supabase roles foundation: `centers`, `role_colors`, `default_roles`, and `roles` tables, with demo center `00000000-0000-4000-8000-000000000001`, 24 allowed label colors, ES/EN default roles, and service role grants.
- 2026-07-01: Added local API app in `apps/api` on port `3001` with CRUD endpoints for roles and role colors. `Configuración > Roles` now reads/writes through the API and database, with a bounded color selector and static permissions block.
- 2026-07-01: Updated role colors so the database stores only stable color keys and color values. Visible color labels live in `apps/web/src/i18n/es.ts`; do not store role color display names in DB.
- 2026-07-01: Standardized app route paths to English (`/settings/users`, `/settings/roles`, `/hr/staff`, `/hr/positions`) while keeping visible labels in Spanish through `apps/web/src/i18n/es.ts`. Converted `Inicio` to a direct `/dashboard` link, changed settings to a gear icon, and replaced role deletion `window.confirm` with a product modal.
- 2026-07-01: Implemented functional users CRUD for `/settings/users`: added `public.users` with `center_id`, composite role/center FK, email normalization, avatar URL, last access and active state; added `/api/users` endpoints; converted the users screen from static mock data to API-backed list/create/edit/delete with generic `Nuevo`/`Guardar` buttons and product delete modal.
- 2026-07-01: Implemented functional positions/cargos CRUD for `/hr/positions`: added `public.default_positions` and `public.positions` with `center_id`, seeded the demo center from the existing mock positions, added `/api/positions` endpoints, and converted the cargos screen to API-backed list/create/edit/delete. `assigned_people_count` is a temporary seeded display counter until staff-position assignments exist.
- 2026-07-01: Removed `active` from cargos/positions across database, API, forms and listings; cargos no longer have active/inactive state.
- 2026-07-01: Added `Encargado de compresor` / `compressor_manager` to `default_positions`, so new dive centers receive it by default.
- 2026-07-01: Implemented functional staff/personal CRUD for `/hr/staff`: added `public.staff` and N:M `public.staff_positions`, with optional `user_id` link for app access and multiple assigned cargos per person. Converted Personal screen to API-backed list/create/edit/delete.
- 2026-07-02: Implemented initial boats module: added `/boats` menu link and card listing, `/boats/[id]` detail ficha, `public.boats` plus documentation, maintenance, checklist, fuel log, staff requirement, and default template tables. Added `/api/boats` CRUD and read endpoints for secondary relations. Seeded two demo boats for the local demo center and documented the module in `docs/sections/boats.md`.
- 2026-07-02: Updated boats model: engine hours moved from a direct boat field to `boat_engine_hour_readings`; checklist items are managed as an independent CRUD card in the boat ficha; skipper assignments are linked to `staff` through `boat_staff_assignments` with one optional primary skipper per boat.
- 2026-07-02: Revised boats UX again: removed separate create/edit pages; `/boats` opens a small one-field create modal for boat name and redirects to `/boats/[id]`; the boat ficha is now the only edit surface for main boat data and all related cards. Added inline CRUD cards for documents, maintenance records, and fuel logs. Fuel logs currently capture only date and amount in euros.
- 2026-07-02: Added `lucide-react` as the standard icon library for new app UI icons after replacing the handcrafted boat ficha camera/metric icons with Lucide icons.
- 2026-07-02: Unified all 1:N CRUD cards in the boat ficha: each card uses an icon-only circular `+` button, create/edit happen in modals, deletes use the generic product confirmation modal, and skippers plus engine-hour readings support editing again.
- 2026-07-02: Standardized main list create/add buttons across Users, Roles, Staff, Positions, Boats, and boat relation cards to the shared circular icon-only `+` button.
- 2026-07-02: Added activable document expiry alerts for boat documents: `boat_documents.alert_enabled`, API/DTO support, a checkbox in the document modal, and a bell indicator in the documents list when alerts are active.
- 2026-07-02: Reorganized app navigation so `Administración` contains `/administration/users`, `/administration/roles`, and `/administration/dive-passes`; kept `Configuración` as an empty reserved section at `/settings`. Added API-backed dive pass CRUD with `dive_passes`, `dive_pass_prices`, `dive_pass_addons`, default addon tables, one-field create modal, full-page ficha editing, price continuity normalization, current-price badge, and seeded default addons for new centers.
- 2026-07-02: Added a shared collapsed `ColorPicker` component for bounded color palette fields. Color selectors now show only the selected color by default, expand the full palette on click, and collapse after selection; applied to Roles and Bonos inmersiones.
- 2026-07-02: Updated Bonos inmersiones detail save flow: `Guardar` now sits at the bottom-right of the 1:1 data card and redirects back to `/administration/dive-passes` after a successful save. Persisted the rule that save/submit buttons belong after form fields, not in form headers.
- 2026-07-02: Added reusable admin toast feedback via `ToastProvider` and TailAdmin short `Alert` styles. Success toast format is `¡Hecho!` plus a complete action sentence. Applied to Bonos inmersiones, Barcos, Personal, Cargos, Usuarios, and Roles, including action error toasts.
- 2026-07-02: Implemented the first Clientes foundation: `customers`, experience types, document templates/versioned questions, document instances, OTP signature/audit tables, check-in sessions, customer dive passes/logs/rentals/pending items/notes/files, and default seeding for the demo/new centers. Added `/customers`, `/customers/[id]`, and public `/checkin/[token]` with simulated OTP/PDF flow. See `docs/sections/customers.md`.
- 2026-07-02: Implemented `Config. Tienda`: recursive categories, category custom fields/options, products, files/media, price-by-one-selectable-field, stock movements, JSON import preview/execute, default store category seed, and routes under `/store-configuration/*`. See `docs/sections/store-configuration.md`.
- 2026-07-03: Began mobile usability pass for the private app: removed viewport-derived sidebar layout state, split mobile drawer and desktop sidebar controls, made the admin shell responsive, converted core CRUD lists to mobile cards plus desktop tables, adapted modals/toasts for mobile, and configured Next dev LAN origins for phone testing.
