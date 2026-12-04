# UI and UX Design

GymDesk is a dense operational tool used at a reception desk and on a phone. The interface must make the next action obvious, keep numbers readable, and work with one hand on a small screen. The design is not a marketing site. It is a work surface.

## Design identity

The brand is The Next Generation Fitness Gym (NGF). The visual identity is a near-black chrome with a strong red brand accent. Semantic colours for success, warning, and danger stay distinct from the brand red so that “brand” and “error” do not mean the same thing.

Core tokens are declared in `src/theme.css`:

```css
:root {
  --navy: #141416;
  --teal: #c92336;
  --line: #e9e5e6;
  --muted: #78747c;
  --surface: #fff;
  --canvas: #f7f6f7;
  --ink: #29272d;
  --soft: #faf8f9;
  --brand-soft: #fff0f2;
  --brand-ink: #b31f31;
  color-scheme: light;
}
:root[data-theme="dark"] {
  --line: #343136;
  --muted: #a7a1ab;
  --surface: #211f24;
  --canvas: #171519;
  --ink: #f0edf1;
  --soft: #28252b;
  --brand-soft: #3a2028;
  --brand-ink: #ff8895;
  color-scheme: dark;
}
```

The variable name `--teal` is historical; it now holds the brand red. Do not assume the name describes the colour. Prefer semantic usage such as `var(--brand-ink)` in new work.

## Light and dark themes

The theme is controlled by the `data-theme` attribute on the root element. `index.html` applies the saved theme before React renders to avoid a flash of the wrong theme. The app supports both themes across desktop and mobile.

Rules for new styles:

- Use CSS variables for surface, text, line, muted, brand, and soft backgrounds.
- Do not hard-code light-only colours in shared components.
- Check both themes on desktop and phone widths.
- Keep semantic status colours readable in both themes; dark-theme overrides already exist for trend indicators in `src/refinements.css`.

## Typography

`src/styles.css` imports DM Sans and defines a local “NGF Rupee” font fallback for the Indian rupee glyph so the currency remains legible while a web font loads. Typography rules also live in `src/typography.css`.

Principles:

- Base font size is 14px for dense operational data.
- Headings use the UI font and tight line height.
- Numbers, dates, and currency must align and remain readable at small sizes.
- Avoid ultra-light weights for small text.
- Use tabular figures where numeric columns need alignment if the existing styles support it.

## CSS file map

| File                  | Responsibility                                                                                 |
| --------------------- | ---------------------------------------------------------------------------------------------- |
| `src/styles.css`      | Base reset, global form controls, buttons, layout primitives, main panels.                     |
| `src/theme.css`       | NGF identity, light/dark tokens, sidebar, brand, navigation.                                   |
| `src/typography.css`  | Type scale and text treatment.                                                                 |
| `src/sidebar.css`     | Sidebar layout and collapsed behavior.                                                         |
| `src/dashboard.css`   | Dashboard board, attention lists, charts, recent payments.                                     |
| `src/mobile.css`      | Phone-specific record cards, toolbars, touch targets, profile and modal adjustments.           |
| `src/refinements.css` | Visual refinements and overrides added over time, including dark-mode details and print rules. |
| `src/auth.css`        | Sign-in screen styling.                                                                        |

CSS is global, not CSS Modules. Class names are shared. Before adding a new class, search for an existing one. Before changing a shared class, check every page and both themes.

## Layout model

The desktop layout uses a persistent sidebar and a main content area. The shell is composed in `src/App.tsx`; navigation items and page headers are in the same file unless extracted. On narrow screens, the sidebar becomes a drawer or compact navigation, and tables become record cards.

```mermaid
flowchart TB
  Shell[App shell]
  Sidebar[Sidebar navigation]
  Main[Main content]
  Header[Page header and actions]
  Body[Page body]
  Shell --> Sidebar
  Shell --> Main
  Main --> Header
  Main --> Body
  Body --> Panels[Panels, tables, records, charts]
```

### Responsive breakpoints

| Breakpoint          | Behavior                                                                                                                         |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `max-width: 600px`  | Phone record cards, full-width search, wrapped toolbar actions, 42-44px touch targets, stacked pagination. See `src/mobile.css`. |
| `max-width: 720px`  | Sidebar/drawer behavior and profile action adjustments. Check `src/theme.css` and `src/mobile.css`.                              |
| `max-width: 900px`  | Layout collapses where the dashboard or multi-column panels need more room. Verify in the component-specific CSS.                |
| `max-width: 1100px` | Dashboard secondary panels span the full grid width. See `src/dashboard.css`.                                                    |

Breakpoints are not a formal design system with a single token file. When changing layout, test the actual page at several widths rather than assuming a breakpoint applies.

## Mobile UX

The phone experience is a first-class path, not an afterthought. Reception staff may use a phone at the desk or on the floor.

Existing mobile patterns:

- Tables become stacked record cards with visible field labels via `td:before`.
- Search fills the available width.
- Toolbar buttons wrap and keep a minimum touch target.
- Row actions become full-width or half-width buttons with labels.
- Pagination stacks and keeps controls reachable.
- Member profile actions stack so WhatsApp and payment actions remain usable.
- Modals scroll within the viewport and avoid horizontal overflow.
- The sidebar becomes a drawer with a backdrop.

Checklist for a mobile change:

- [ ] No horizontal scrolling at 360px width.
- [ ] Buttons are at least 42-44px high where they are primary touch targets.
- [ ] Long names, emails, and phone numbers wrap instead of overflowing.
- [ ] The primary action is visible without pinch-zoom.
- [ ] Sticky headers or footers do not cover form fields.
- [ ] Both light and dark themes were checked.
- [ ] Any fixed element respects the safe area on iOS if it touches the bottom edge.

## Forms

Forms are built from labeled inputs, selects, and textareas. `label` wraps the control so the label is associated implicitly. Validation messages should be specific and placed near the field or summarized at the top of the form.

Guidelines:

- Use the correct input type (`tel`, `email`, `date`, `number`) where it improves the mobile keyboard.
- Show units and currency clearly. Money is entered and displayed as rupees while stored as paise.
- Do not rely on placeholder text as the only label.
- Disable submit only when the action is truly unavailable; explain why.
- Keep destructive actions visually distinct and require confirmation where the operation is irreversible or financially significant.
- After a failed save, preserve the user's input.

## Tables and records

Desktop uses tables for scanability. Mobile uses card-like rows. This dual presentation is a deliberate response to limited width.

Rules:

- Keep column order stable within a page.
- Use the existing `.table-scroll` and record patterns.
- Do not hide critical financial data on mobile; move it into the card layout instead.
- Keep row actions keyboard-accessible and labeled. Icon-only buttons need an accessible name.
- Pagination must be usable with a keyboard and must announce the current range.

## Modals and dialogs

Modals are used for member editing, payment entry, receipts, attendance correction, staff changes, and confirmation flows. The app composes them in `src/App.tsx` and feature files.

Requirements:

- Focus moves into the dialog and returns to the trigger when closed.
- Escape closes a non-destructive dialog.
- The dialog has an accessible name.
- Background scroll is locked while open.
- Destructive confirmation states the consequence and the affected member or amount.
- The dialog remains usable on a 360px-wide screen.
- A busy state prevents duplicate submission but does not erase the form.

## Feedback, empty states, and errors

The app uses toasts, inline errors, loading states, and empty-state panels. Good feedback answers three questions: what happened, what it affects, and what the user can do next.

Examples:

- “Saved successfully” after a committed command.
- “Message accepted, but the delivery log could not be refreshed. Refresh to see its status.”
- “Workspace loading timed out. Please retry.”
- A pending-fees empty state that says there are no outstanding fees for the current filter.

Avoid:

- “Error” with no context.
- Claiming a write failed when it committed but the refresh failed.
- Showing stale financial totals while a full-history hydration is still pending.
- Logging member phone numbers, notes, or tokens to the console.

## Accessibility

The codebase already uses focus-visible outlines, ARIA labels in several record regions, and semantic buttons. Continue that work.

Baseline checklist:

- Keyboard: every action reachable without a mouse; visible focus.
- Names: icon buttons have `aria-label` or visible text.
- Contrast: check text and status chips in both themes.
- Forms: labels, error associations, and instructions.
- Motion: respect reduced-motion preferences for non-essential animation.
- Zoom: layout remains usable at 200% zoom.
- Touch: targets large enough on mobile.
- Tables: headers are real headers; scrollable regions have labels and `tabIndex` where needed.

## PWA and install experience

The PWA pieces are:

| File                          | Role                                                                              |
| ----------------------------- | --------------------------------------------------------------------------------- |
| `public/manifest.webmanifest` | App name, icons, theme, display mode.                                             |
| `public/sw.js`                | Cache shell and hashed assets; network-first for navigation; bounded asset cache. |
| `src/InstallPrompt.tsx`       | Captures `beforeinstallprompt`, offers install, remembers dismissal.              |
| `index.html`                  | Theme boot script and install-event capture.                                      |
| `src/main.tsx`                | Registers the service worker in production.                                       |
| `public/_headers`             | CSP, security headers, caching.                                                   |

The service worker is not an offline database. It caches the shell and static assets. Do not promise offline editing. Mutations require a connection, and `useWorkspace` checks the online state before saving.

## Branding and content style

- Use “member”, “membership”, “payment”, “receipt”, “visit”, and “reminder” consistently.
- User-facing cancellation language is “Cancel payment” and “CANCELLED”. The database and internal fields still use `void`, `voided`, and `void_reason`; do not rename those casually.
- Prefer sentence-style, direct labels over jargon.
- Use Indian English and INR formatting consistent with `src/shared/formatters.ts`.
- Do not use emoji in operational UI unless the product explicitly adopts them.

## Design review checklist

Before calling a UI change complete:

- [ ] It works at 360px, 768px, and desktop width.
- [ ] It works in light and dark themes.
- [ ] It uses existing tokens and components where possible.
- [ ] Empty, loading, error, and success states are all considered.
- [ ] Financial values are formatted consistently and not truncated.
- [ ] Keyboard and screen-reader basics are covered.
- [ ] No sensitive data appears in logs or error messages.
- [ ] `npm run typecheck` and the relevant UI tests pass.

## Exercises

1. Open `src/mobile.css` and list the patterns used to turn a table row into a mobile card.
2. Pick a modal in `src/App.tsx` and audit its focus, escape behavior, and mobile layout.
3. Find one hard-coded colour that should be a theme token. Explain the risk in dark mode.
4. Improve an empty state without changing business logic. Name the component, the new copy, and the test you would run.
5. Explain why the service worker does not make the app an offline editor.

## Next step

Read [05-BACKEND-DEVELOPMENT.md](05-BACKEND-DEVELOPMENT.md) to see how the UI actions become validated database commands.
