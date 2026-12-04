# Design system - FixIt Campus

Principle: a modern, light and airy product UI (think Linear / Vercel dashboards). Soft surfaces, generous rounding, one indigo accent, clear hierarchy, small details that make it feel alive.

## Layout
- Desktop (>= 960px): fixed light sidebar (248px) with the logo, icon navigation (active item = tinted pill) and a user card with avatar, role and log out at the bottom.
- Mobile: slim top bar (logo + avatar) and a bottom tab bar with icons and labels.
- The login page has no sidebar: a centered card on the page background.
- Content max-width 1080px. 4px spacing base (4, 8, 16, 24, 32, 40, 56).

## Colors (CSS variables in frontend/src/styles.css)
- Page --bg #f6f7f9, cards --surface #ffffff, muted blocks --surface-muted #f3f4f7
- Text --text #12141c, --text-secondary #565d6e, --text-tertiary #848b9b
- Borders --border-subtle #e6e8ee (cards), --border #d3d7e0 (inputs)
- Accent --accent #5b5bd6 (hover #4b4bc6), tint #eeeefd. Only one accent color.
- Status (pill = tinted background + dark text + dot): open sky, in progress amber, resolved emerald, closed slate
- Priority: low slate, medium sky, high orange, critical rose. Tickets show it as a colored bar on the left edge.
- Dark mode has its own token values (`:root[data-theme="dark"]`). It starts from the system setting; the header button switches it and the choice is saved.

## Typography
- Inter if installed, otherwise Segoe UI Variable / system-ui (no external font download).
- Sizes: 12 labels, 13 secondary, 14 body, 15 card titles, 24 page titles, 30 big numbers. Weights 400 / 500 / 600.
- Titles use a slight negative letter-spacing (-0.02em). Numbers use tabular figures.

## Shape and depth
- Radius: 10px controls and buttons, 12px tiles, 14px cards, fully rounded badges.
- Cards: 1px subtle border + very light shadow. Hover: border darkens, soft larger shadow, 1px lift.
- Focus: accent border + 3px soft ring.

## Components
- Primary button: solid indigo, white text, subtle colored shadow, optional 16px line icon. Secondary: white with border. Text button: accent text. Danger text button for delete.
- Summary tiles on the tickets page: small colored dot, label, big number.
- Ticket card: id and time on top, semibold title, 2-line description, status and priority pills. In narrow containers (kanban, phones) the pills move under the text.
- Rooms: one rounded card per room with a tinted icon tile and actions on the right.
- Kanban: tinted columns with a colored dot, name and count.
- Detail page: main column (title, pills, description) and a side panel with properties and actions.
- Empty states: dashed border box with one sentence and one action.
- Motion: pages fade in and rise 6px (200ms), hover transitions 120-200ms. Disabled automatically with prefers-reduced-motion.

## Forbidden
- Gradients, glow, glassmorphism, emojis, stock illustrations, decorative animations
- More than one accent color
- Hardcoded colors or sizes in components: always use the CSS variables
- Marketing text or placeholder content

## Accessibility
Contrast AA, visible focus states, labels on all inputs, buttons are <button>, links are <a>, icons are aria-hidden, keyboard navigation.
