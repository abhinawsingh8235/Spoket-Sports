---
name: Spoket Sports Editorial Minimal
colors:
  paper: "#FAFAF9"
  surface: "#F2F2F0"
  sand: "#EAE7E0"
  card: "#FFFFFF"
  ink: "#0F0F0E"
  muted: "#6B6B66"
  border: "#E4E4E0"
  accent: "#FC4C02"
  success: "#1F9D55"
  danger: "#B4232A"
typography:
  display:
    fontFamily: "Newsreader"
    fontWeight: 400
    letterSpacing: "-0.025em"
    lineHeight: 1.05
  body:
    fontFamily: "Plus Jakarta Sans"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.55
radii:
  card: "14px"
  hero: "20px"
  input: "8px"
  pill: "9999px"
---

## Overview
Spoket Sports uses a calm, tactile, matte-paper aesthetic inspired by editorial product showcases. Warm off-white (`#FAFAF9`), soft stone (`#F2F2F0`), and warm sand (`#EAE7E0`) surfaces frame crisp black-and-white photography and high-contrast charcoal (`#0F0F0E`) typography.

## Color & Accent Discipline
- **Canvas & Surfaces:** Use `#FAFAF9` (`bg-bg`) for the page canvas, `#FFFFFF` (`bg-white`) for elevated cards, and `#F2F2F0` (`bg-surface`) for media frames and segmented tab tracks.
- **Hairline Borders:** Cards and inputs use `1px` `#E4E4E0` (`border-border`) borders instead of heavy drop shadows.
- **Restrained Accent:** `#FC4C02` (`--color-accent`) is reserved strictly for tiny status indicators (e.g., the hero collection dot). Never use it as a large background fill for badges or banners.

## Typography & Controls
- **Display Headings (`font-serif`):** `Newsreader` at regular weight (`400`) with tight negative tracking (`-0.02em`) and natural sentence/title case.
- **UI & Body (`font-sans`):** `Plus Jakarta Sans` for crisp, legible prices, specs, and form labels.
- **Interactive Controls:** Primary buttons, filter chips, and navigation tabs use full-pill (`rounded-full`) geometry. Form inputs use subtle `8px` (`rounded-lg`) corners with `border-border` and `focus:border-ink`.
