---
name: GBU Campus Maintenance System
description: Campus maintenance complaint-tracking system for Gautam Buddha University.
colors:
  primary: "oklch(0.38 0.12 285)"
  primary-foreground: "oklch(0.985 0 0)"
  secondary: "oklch(0.58 0.12 185)"
  secondary-foreground: "oklch(0.985 0 0)"
  background: "oklch(0.98 0.01 240)"
  foreground: "oklch(0.18 0.03 240)"
  card: "oklch(1 0 0)"
  card-foreground: "oklch(0.18 0.03 240)"
  muted: "oklch(0.96 0.01 240)"
  muted-foreground: "oklch(0.4 0.02 240)"
  accent: "oklch(0.96 0.01 240)"
  accent-foreground: "oklch(0.38 0.12 285)"
  destructive: "oklch(0.577 0.245 27.325)"
  destructive-foreground: "oklch(0.985 0 0)"
  border: "oklch(0.92 0.01 240)"
  input: "oklch(0.92 0.01 240)"
  ring: "oklch(0.38 0.12 285)"
typography:
  sans:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  heading:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.01em"
rounded:
  sm: "0.45rem"
  md: "0.6rem"
  lg: "0.75rem"
  xl: "0.9rem"
  2xl: "1.05rem"
spacing:
  xs: "0.25rem"
  sm: "0.5rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    padding: "0.5rem 1rem"
  button-primary-hover:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.primary-foreground}"
    rounded: "{rounded.lg}"
    padding: "0.5rem 1rem"
  button-outline:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "0.5rem 1rem"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.card-foreground}"
    rounded: "{rounded.xl}"
    padding: "1rem"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "0.75rem 1rem"
---

# Design System: GBU Campus Maintenance System

## Overview

**Creative North Star: "The Campus Service Desk"**

A calm, institutional work surface for reporting and tracking campus maintenance issues. The system favors legibility, clear ownership, and predictable status progression over decoration. Indigo anchors the brand; teal provides a secondary accent for success/secondary actions. Surfaces are flat, light, and card-based; depth comes from thin rings and soft shadows on hover, never from heavy gradients. Dark mode is supported but the light theme is the canonical one.

**Key Characteristics:**
- Indigo primary (`oklch(0.38 0.12 285)`) on slate-50 backgrounds; teal secondary for accents.
- Inter for all text; `font-heading` aliases `font-sans` (no separate display face).
- 12px base radius (`--radius: 0.75rem`) with a graduated scale; cards use `rounded-xl` (16.8px).
- Flat surfaces with `ring-1 ring-foreground/10`; shadows appear only on hover/elevation.
- 4px spacing rhythm (Tailwind default); cards use `--card-spacing` (1rem default, 0.75rem compact).

## Colors

Indigo-led palette with a teal secondary and neutral slate surfaces.

### Primary
- **Indigo 800** (oklch(0.38 0.12 285)): Primary actions, links, focus rings, brand chrome. Used on ≤30% of any screen; its restraint is the point.

### Secondary
- **Teal 600** (oklch(0.58 0.12 185)): Secondary actions, success states, secondary accents.

### Neutral
- **Slate 50** (oklch(0.98 0.01 240)): Page background.
- **White** (oklch(1 0 0)): Card/popover surfaces.
- **Slate 900** (oklch(0.18 0.03 240)): Body text and headings.
- **Slate 400** (oklch(0.4 0.02 240)): Muted/secondary text.
- **Slate 200** (oklch(0.92 0.01 240)): Borders, inputs, dividers.

### Functional
- **Destructive** (oklch(0.577 0.245 27.325)): Errors, destructive actions, invalid states.

**The One Voice Rule.** The indigo primary carries all primary actions and brand identity; secondary colors (teal) appear only for distinct semantic roles (success, secondary). Never introduce a third accent.

## Typography

**Display Font:** Inter (with system-ui, sans-serif fallback)
**Body Font:** Inter (with system-ui, sans-serif fallback)
**Label/Mono Font:** Inter; monospace only for ticket IDs (font-mono)

**Character:** A single, highly legible sans-serif (Inter) across all roles keeps the interface utilitarian and accessible; hierarchy comes from weight and size, not from mixing faces. Headings use `font-heading` which aliases `font-sans`.

### Hierarchy
- **Display** (600, 2.25rem, 1.2): Page titles and hero headings.
- **Headline** (600, 1.5rem, 1.25): Section headings.
- **Title** (600, 1.125rem, 1.3): Card titles.
- **Body** (400, 0.875rem, 1.5): Default body copy; max line length ~75ch.
- **Label** (500, 0.75rem, 1.4, 0.01em): Form labels, captions, metadata.

### Named Rules
**The Single Face Rule.** One typeface (Inter) for the entire UI; hierarchy is achieved through weight (400/500/600) and size, never by switching families.

## Layout

Tailwind default grid with a 4px rhythm. Containers center with max-widths per breakpoint; sidebars are fixed at 16rem (desktop) and collapse to a top bar on mobile. Cards use a 1rem internal padding (`--card-spacing`) that compacts to 0.75rem at `data-size="sm"`. Forms use `h-12` inputs with `space-y-5`. Responsive breakpoints follow Tailwind defaults (sm 640, md 768, lg 1024, xl 1280).

## Elevation & Depth

Flat by default. Surfaces are white cards on slate-50 with a 1px ring (`ring-1 ring-foreground/10`); shadows appear only as hover/elevation response (`shadow-md`, `shadow-lg` on cards on hover). No glassmorphism or heavy drop shadows. Dark mode uses tonal layering (darker surfaces) instead of shadows.

### Shadow Vocabulary
- **Card hover** (`shadow-md`): subtle lift on interactive cards.
- **Modal/popover** (`shadow-lg`): dialogs and popovers.

### Named Rules
**The Flat-By-Default Rule.** Surfaces are flat at rest; shadows appear only as a response to state (hover, focus, elevation). Depth is conveyed by borders and rings, not by shadow.

## Shapes

Rounded corners throughout, graduated from a 12px base (`--radius: 0.75rem`): `sm` 7.2px, `md` 9.6px, `lg` 12px, `xl` 16.8px, `2xl` 21.6px. Buttons use `rounded-lg` (12px); cards use `rounded-xl` (16.8px); inputs use `rounded-lg`. No fully-rounded pills except status badges and avatars. Borders are 1px solid slate-200.

## Components

### Buttons
- **Shape:** 12px radius (`rounded-lg`), 4px vertical padding, 1rem horizontal.
- **Primary:** indigo background, white text, `hover:bg-primary/80`, active translate-y-px.
- **Outline:** white background, slate border, hover fills muted.
- **Secondary:** teal-tinted via `bg-secondary`.
- **Ghost:** transparent, hover fills muted.
- **Destructive:** red-tinted `bg-destructive/10` text.
- **Focus:** 3px ring in primary at 50% opacity (`focus-visible:ring-3 focus-visible:ring-ring/50`).

### Cards
- **Corner Style:** 16.8px (`rounded-xl`).
- **Background:** white on slate-50; `ring-1 ring-foreground/10`.
- **Shadow Strategy:** flat at rest; `shadow-md` on hover for interactive cards.
- **Internal Padding:** 1rem default, 0.75rem compact (`data-size="sm"`).

### Inputs / Fields
- **Style:** 1px slate border, white/slate-50 background, 12px radius, 3rem height (`h-12`) in forms, `h-8`/`h-9` in compact contexts.
- **Focus:** border shifts to blue-500 with a 2px ring at 20% opacity.
- **Error:** red border + red ring (`aria-invalid`).

### Navigation
- **Style:** fixed sidebar (desktop) with indigo active state; top bar on mobile. Links use `text-sm font-medium`, active = `bg-primary/10 text-primary`.
- **Mobile:** hamburger collapses sidebar into a sheet.

### Status Badges
- **Style:** small pill (`rounded-full`), semantic color (emerald success, amber warning, red destructive, slate neutral) at 10% background / full text.

## Do's and Don'ts

### Do:
- **Do** use the graduated radius scale (7.2 → 31.2px) and match component to its role.
- **Do** keep primary indigo on ≤30% of any screen; its restraint is the point.
- **Do** use `ring-1 ring-foreground/10` for card borders instead of `border`.
- **Do** provide `focus-visible` rings on every interactive element.
- **Do** use `font-mono` only for ticket IDs and code.

### Don't:
- **Don't** introduce a third accent color; primary (indigo) + secondary (teal) only.
- **Don't** use heavy drop shadows at rest; shadows are hover/elevation responses.
- **Don't** mix typefaces; Inter is the only face.
- **Don't** use fully-rounded pills except for badges and avatars.
- **Don't** redefine token values in prose; the frontmatter is normative.