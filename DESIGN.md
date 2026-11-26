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

<!-- impeccable:design-map -->
Name: GBU Campus Maintenance System
Colors: primary: primary oklch(0.06 0 0); neutral: background oklch(1 0 0); accent: accent oklch(0.92 0.08 160); destructive: destructive oklch(0.58 0.22 27)
Fonts: Geist Variable (sans, heading, body, label); ui-monospace (mono)
Spacing: xs 0.25rem, sm 0.5rem, md 1rem, lg 1.5rem, xl 2rem
Radius: sm 0px, md 0px, lg 0px, xl 0px, 2xl 0px
North Star: "The Dispatch Terminal"
Rules:
- The One Voice Rule. Ink is the only voice; mint appears only to mark live/active status, red only for destruction.
- The Single Face Rule. One typeface (Geist) for the entire UI; headings are italic by default.
- The Hard-Shadow Rule. Shadows are solid 4px/8px offsets with zero blur.
Elevation:
- Default: 4px 4px 0 0 #0F0F0F
- Large: 8px 8px 0 0 #0F0F0F
Don't:
- Don't use soft drop shadows or blur; shadows are solid offsets.
- Don't round corners on cards, buttons, or inputs.
- Don't introduce color beyond ink + mint (live) + red (destructive).
- Don't mix typefaces; Geist is the only face.
- Don't redefine token values in prose; the frontmatter is normative.
Do:
- Do keep corners square (0px) on all surfaces except status badges.
- Do use hard offset shadows (4px/8px, zero blur) for depth.
- Do use Geist for all text; headings are italic by default.
- Do use mint accent only to mark live/active status.
- Do provide focus-visible rings on every interactive element.
Full: .impeccable/design-full.md (read a section when you need its detail)
