---
name: GBU Campus Maintenance System
description: Campus maintenance complaint-tracking system for Gautam Buddha University.
colors:
  primary: "oklch(0.06 0 0)"
  primary-foreground: "oklch(1 0 0)"
  secondary: "oklch(0.93 0.005 90)"
  secondary-foreground: "oklch(0.06 0 0)"
  background: "oklch(1 0 0)"
  foreground: "oklch(0.06 0 0)"
  card: "oklch(1 0 0)"
  card-foreground: "oklch(0.06 0 0)"
  muted: "oklch(0.92 0.005 90)"
  muted-foreground: "oklch(0.35 0 0)"
  accent: "oklch(0.92 0.08 160)"
  accent-foreground: "oklch(0.06 0 0)"
  destructive: "oklch(0.58 0.22 27)"
  destructive-foreground: "oklch(1 0 0)"
  border: "oklch(0.8 0 0)"
  input: "oklch(0.8 0 0)"
  ring: "oklch(0.06 0 0)"
typography:
  sans:
    fontFamily: "Geist Variable, Geist, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  heading:
    fontFamily: "Geist Variable, Geist, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Geist Variable, Geist, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist Variable, Geist, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  sm: "0px"
  md: "0px"
  lg: "0px"
  xl: "0px"
  2xl: "0px"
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
    rounded: "{rounded.lg}"
    padding: "1rem"
  input:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "0.75rem 1rem"
---

# Design System: GBU Campus Maintenance System

## Overview

**Creative North Star: "The Dispatch Terminal"**

A monochrome, editorial interface that reads like a campus dispatch log. Surfaces are white paper on white; ink carries every mark. Typography is bold-italic Geist for headings over a neutral Geist body, producing a sharp, authoritative tone. Hard 4px/8px offset shadows replace soft drop shadows; corners are squared (0px radius) everywhere except status badges. Color is almost entirely absent — a mint accent marks live/active states, red marks destruction. Dark mode inverts to ink-on-black.

**Key Characteristics:**
- Monochrome ink (`oklch(0.06 0 0)`) on white; slate scale collapsed to greys.
- Geist for all text; headings are extra-bold italic with tight leading.
- 0px radius everywhere (sharp corners); status badges remain pills.
- Hard offset shadows (4px/8px) instead of soft drop shadows; no blur.
- 4px spacing rhythm; cards use 1rem internal padding.

## Colors

Monochrome ink palette with a single mint live-accent and red for destruction.

### Primary
- **Ink** (oklch(0.06 0 0)): All primary actions, headings, brand chrome, focus rings. The only "color" on most screens.

### Secondary
- **Concrete** (oklch(0.93 0.005 90)): Secondary surfaces, muted backgrounds, secondary buttons.

### Neutral
- **Paper** (oklch(1 0 0)): Page and card backgrounds.
- **Ink** (oklch(0.06 0 0)): Body text.
- **Grey 35** (oklch(0.35 0 0)): Muted/secondary text.
- **Grey 80** (oklch(0.8 0 0)): Borders, inputs, dividers.

### Functional
- **Mint** (oklch(0.92 0.08 160)): Live/active accent (accent token) — used sparingly to mark "live" status.
- **Red** (oklch(0.58 0.22 27)): Errors, destructive actions.

**The One Voice Rule.** Ink is the only voice; mint appears only to mark live/active status, red only for destruction. No third accent.

## Typography

**Display Font:** Geist Variable (with Geist, system-ui, sans-serif fallback)
**Body Font:** Geist Variable (with Geist, system-ui, sans-serif fallback)
**Label/Mono Font:** ui-monospace (SFMono, Menlo, Consolas)

**Character:** A single geometric sans (Geist) for everything; headings are extra-bold italic with tight tracking, giving an editorial/dispatch tone. Hierarchy comes from weight (400/500/800) and size.

### Hierarchy
- **Display** (800 italic, 2.25rem, 1.05, -0.02em): Page titles and hero headings.
- **Headline** (800 italic, 1.5rem, 1.05, -0.02em): Section headings.
- **Title** (800 italic, 1.125rem, 1.05, -0.02em): Card titles.
- **Body** (400, 0.875rem, 1.5): Default body copy; max line length ~75ch.
- **Label** (500, 0.75rem, 1.4, 0.01em): Form labels, captions, metadata.
- **Mono** (400, 0.875rem, 1.5): Ticket IDs and code.

### Named Rules
**The Single Face Rule.** One typeface (Geist) for the entire UI; headings are italic by default. Hierarchy via weight and size.

## Layout

Tailwind default grid with a 4px rhythm. Containers center with max-widths per breakpoint; sidebars fixed at 16rem (desktop), collapse to top bar on mobile. Cards use 1rem internal padding. Forms use h-12 inputs with space-y-5. Responsive breakpoints follow Tailwind defaults (sm 640, md 768, lg 1024, xl 1280).

## Elevation & Depth

Hard offset shadows only. Surfaces are white with 1px ink borders (`border-border`); depth comes from 4px/8px solid black offsets (`shadow`, `shadow-lg`), never soft blur. Dark mode uses tonal layering (darker surfaces) with 20% white borders.

### Shadow Vocabulary
- **Default** (`4px 4px 0 0 #0F0F0F`): cards, buttons at rest.
- **Large** (`8px 8px 0 0 #0F0F0F`): modals, popovers, elevated panels.

### Named Rules
**The Hard-Shadow Rule.** Shadows are solid 4px/8px offsets with zero blur. No soft drop shadows anywhere.

## Shapes

Squared corners everywhere: `--radius: 0px`, so all radii compute to 0. The only rounded elements are status badges (pills, `rounded-full`). Borders are 1px solid (ink in light mode, 20% white in dark). No rounded cards, buttons, or inputs.

## Components

### Buttons
- **Shape:** 0px radius (`rounded-none`), 4px vertical padding, 1rem horizontal.
- **Primary:** ink background, white text.
- **Outline:** white background, ink border, hover fills muted.
- **Secondary:** concrete background (`bg-secondary`).
- **Ghost:** transparent, hover fills muted.
- **Destructive:** red-tinted.
- **Focus:** 3px ring in ink at 50% opacity.

### Cards
- **Corner Style:** 0px (`rounded-none`).
- **Background:** white on white; 1px ink border (`border-border`).
- **Shadow Strategy:** 4px hard offset at rest.
- **Internal Padding:** 1rem default.

### Inputs / Fields
- **Style:** 1px ink border, white background, 0px radius, 3rem height (`h-12`) in forms.
- **Focus:** border stays ink with ring.
- **Error:** red border + red ring.

### Navigation
- **Style:** fixed sidebar (desktop) with ink active state; top bar on mobile. Links use `text-sm font-medium`, active = ink background + white text.
- **Mobile:** hamburger collapses sidebar into a sheet.

### Status Badges
- **Style:** pill (`rounded-full`), semantic color (mint live, red destructive, slate neutral) at 10% background / full text, with 1px ink border.

## Do's and Don'ts

### Do:
- **Do** keep corners square (0px) on all surfaces except status badges.
- **Do** use hard offset shadows (4px/8px, zero blur) for depth.
- **Do** use Geist for all text; headings are italic by default.
- **Do** use mint accent only to mark live/active status.
- **Do** provide focus-visible rings on every interactive element.

### Don't:
- **Don't** use soft drop shadows or blur; shadows are solid offsets.
- **Don't** round corners on cards, buttons, or inputs.
- **Don't** introduce color beyond ink + mint (live) + red (destructive).
- **Don't** mix typefaces; Geist is the only face.
- **Don't** redefine token values in prose; the frontmatter is normative.