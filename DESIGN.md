# EaseAcad Design System

- **Aesthetic:** Minimalist editorial collegiate workspace (warm paper + pastel accents + crisp typography).
- **Theme:** Warm cream paper (`#f7f5f0`) light mode and midnight charcoal (`#141416`) dark mode (`data-theme="dark"`).
- **Typography:** `Plus Jakarta Sans` (UI & oversized editorial headings) and `Geist Mono` (timers, shortcuts, code).
- **7 Course Colors:** `#dc4c4c`, `#e58a35`, `#d2ad24`, `#4d9b62`, `#3985c6`, `#8054b8`, `#c34f91`.
- **Motion Engine:** `framer-motion` (GPU-only `transform`/`opacity` + `useScroll`/`useTransform` + `AnimatePresence`), `0ms` on high-frequency inputs/tabs, `prefers-reduced-motion` honored, `overflow-x: clip` for sticky navbar, `≥44px` mobile touch targets.
- **Protected Intentional Choices:**
  - Session-gated Preloader (`EA` mark slides left to reveal `EaseAcad`, hero rises and zooms in).
  - Acronym Collapse (`Ease Academic` → `EA`) and Scroll-linked Green Gradient Word Fill.
  - Top-down staggered Navigation Overlay with dimmed backdrop.
  - Stacked pastel course cards with shared/scroll travel transitions.
  - Minimal `Subjects` hover text-shift + `→` arrow + live preview swap, and `Tasks` oversized typography + hover preview card.
  - `⌘K`/`Ctrl+K` global search, collapsible Pomodoro timer, `pre-wrap` notes with Write/Preview, `Save & Add Another` tasks, Copy/Print/Favicons.
