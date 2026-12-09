# AIOM Admin Dashboard Design

## Product feel

Operational admin interface for managing customers, products, suppliers, orders, receipts, inventory, and reports. Prioritize scanability, clear data hierarchy, and dependable task completion. Keep screens familiar across domains so staff can move between lists, details, and forms without relearning controls.

## Current visual foundation

- React dashboard built on TailwindCSS, SCSS, and shared components under `src/Common/`.
- Default typeface: Public Sans. Use the existing `font-public` utility where a font class is needed.
- Main palette: Tailwind slate neutrals with blue as the primary action and active-navigation color. `custom-*` maps to Tailwind blue in `tailwind.config.js`.
- Status colors: use existing red, green, yellow, and orange palettes for error, success, caution, and attention states. Keep meaning consistent; pair color with text or an icon.
- Light and dark modes are supported. Reuse the existing `dark:` variants and theme tokens; check both modes when changing shared UI.
- The shell supports vertical and horizontal navigation, compact sidebar modes, and a responsive header. Preserve these existing layout behaviors.

## Layout and hierarchy

- Keep the primary task and page title easy to find. Use the shared `BreadCrumb` for location context where appropriate.
- Prefer the established dashboard pattern: page heading and actions, filters or summary, then the main table or content sections.
- Use cards to group related summaries and form sections. Avoid adding decorative containers that compete with operational data.
- Keep dense data aligned in columns. Right-align numeric and money values; use consistent date and VND formatting helpers.
- On narrow screens, preserve access to key actions and filters; allow wide tables to scroll instead of squeezing values into unreadable columns.

## Components and controls

- Reuse `Common/` components before creating feature-specific replacements. Existing shared building blocks include `TableContainer`, `TableCustom`, `Pagination`, `DeleteModal`, `BreadCrumb`, `Button`, modal, drawer, tabs, and select components.
- Use shared server-side pagination patterns for data lists. Keep sorting, filtering, and pagination states visible and predictable.
- Use established Tailwind utilities and theme colors. For a new shared pattern, place it in `src/Common/`; keep domain-only components beside their feature screen.
- Buttons need clear labels and consistent hierarchy: one primary action per task area, secondary actions visually quieter, destructive actions clearly marked and confirmed.
- Forms use Formik and Yup, show field-level validation, and disable submission while saving.
- Use Lucide or the icon set already present in the nearby screen. Icons should support labels, not replace important text.

## States and feedback

- Every asynchronous view must account for loading, recoverable error with retry, empty state with a useful next action, and populated success state.
- Confirm destructive actions with `DeleteModal` or the established confirmation pattern.
- Show operation outcomes through the existing toast system. Keep errors actionable and avoid relying on color alone.
- Make status badges readable and consistent across list, detail, and receipt/order flows.

## Content and localization

- All user-facing dashboard copy goes through i18next and `src/locales/`; do not add hardcoded labels or messages.
- Use concise Vietnamese labels consistent with surrounding screens, with translations maintained for supported locales.
- Preserve domain terminology for money, stock, receipts, and order statuses. Format VND and dates through shared helpers rather than page-specific formatting.

## Accessibility and responsive behavior

- Use semantic buttons, links, labels, and table headers. Provide accessible names for icon-only controls.
- Maintain visible keyboard focus and sufficient contrast in both themes.
- Keep controls usable at responsive breakpoints. Avoid hover-only access to important actions.
- Ensure modals and drawers have a clear close path and preserve the existing keyboard and focus behavior.

## Change guidance

- Match the nearest existing screen in the same domain before introducing a new visual pattern.
- Keep page components focused on layout and orchestration; extract tables, forms, and modals into sibling components as they grow.
- When changing shared styling or controls, review representative list, detail, and form screens in light and dark modes.
- Treat this document as a guide to the current product foundation, not authorization to restyle unrelated screens.
