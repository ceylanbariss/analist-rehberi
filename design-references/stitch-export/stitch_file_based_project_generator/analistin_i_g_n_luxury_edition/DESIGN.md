---
name: Analistin İş Günü - Luxury Edition
colors:
  surface: "#fbf9f4"
  surface-dim: "#dbdad5"
  surface-bright: "#fbf9f4"
  surface-container-lowest: "#ffffff"
  surface-container-low: "#f5f3ee"
  surface-container: "#f0eee9"
  surface-container-high: "#eae8e3"
  surface-container-highest: "#e4e2dd"
  on-surface: "#1b1c19"
  on-surface-variant: "#424842"
  inverse-surface: "#30312e"
  inverse-on-surface: "#f2f1ec"
  outline: "#727972"
  outline-variant: "#c2c8c0"
  surface-tint: "#45664d"
  primary: "#32533b"
  on-primary: "#ffffff"
  primary-container: "#4a6b52"
  on-primary-container: "#c5eacb"
  inverse-primary: "#abcfb1"
  secondary: "#8e4d31"
  on-secondary: "#ffffff"
  secondary-container: "#ffaa88"
  on-secondary-container: "#793c22"
  tertiary: "#735c00"
  on-tertiary: "#ffffff"
  tertiary-container: "#cba72f"
  on-tertiary-container: "#4e3d00"
  error: "#ba1a1a"
  on-error: "#ffffff"
  error-container: "#ffdad6"
  on-error-container: "#93000a"
  primary-fixed: "#c7eccc"
  primary-fixed-dim: "#abcfb1"
  on-primary-fixed: "#01210e"
  on-primary-fixed-variant: "#2e4e37"
  secondary-fixed: "#ffdbce"
  secondary-fixed-dim: "#ffb598"
  on-secondary-fixed: "#370e00"
  on-secondary-fixed-variant: "#71361c"
  tertiary-fixed: "#ffe088"
  tertiary-fixed-dim: "#e9c349"
  on-tertiary-fixed: "#241a00"
  on-tertiary-fixed-variant: "#574500"
  background: "#fbf9f4"
  on-background: "#1b1c19"
  surface-variant: "#e4e2dd"
typography:
  display-xl:
    fontFamily: Fraunces
    fontSize: 84px
    fontWeight: "300"
    lineHeight: 90%
    letterSpacing: -0.04em
  display-lg:
    fontFamily: Fraunces
    fontSize: 48px
    fontWeight: "400"
    lineHeight: 110%
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Fraunces
    fontSize: 32px
    fontWeight: "500"
    lineHeight: 120%
    letterSpacing: -0.01em
  body-main:
    fontFamily: inter
    fontSize: 16px
    fontWeight: "400"
    lineHeight: 160%
    letterSpacing: -0.01em
  utility-bold:
    fontFamily: inter
    fontSize: 12px
    fontWeight: "600"
    lineHeight: 100%
    letterSpacing: 0.05em
  caption:
    fontFamily: inter
    fontSize: 13px
    fontWeight: "400"
    lineHeight: 140%
    letterSpacing: 0px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  unit: 4px
  container-max: 1440px
  gutter: 32px
  margin-edge: 64px
  section-gap: 128px
---

## Brand & Style

This design system is anchored in the concept of "Editorial Intelligence." It balances the cold precision of high-finance analysis with the warm, tactile prestige of a physical luxury publication. The personality is authoritative yet inviting, aiming to evoke the feeling of reading a bespoke leather-bound report or an exclusive digital gallery.

The style is a sophisticated blend of **Minimalism** and **Tactile Glassmorphism**. It utilizes expansive cinematic whitespace to allow content to breathe, while employing layered textures and micro-interactions to create a sense of physical depth. The visual language moves away from standard dashboard patterns toward a high-end editorial experience, prioritizing intentionality in every pixel and transition.

## Colors

The palette is rooted in organic, high-end materials. The primary background (#FAF8F3) acts as a "parchment" base, which should be enhanced with a subtle grain texture (2-3% opacity) to prevent a flat digital feel.

- **Deep Forest (#4A6B52):** Used for primary semantic weight—headlines, main navigation states, and primary CTAs. It represents stability and growth.
- **Terracotta (#C77B5C):** Used for secondary interactions and data visualization accents. It provides a human, warm counterpoint to the green.
- **Gold/Silk (#D4AF37):** Reserved exclusively for "High-Value" highlights, such as premium insights, featured quotes, or active status indicators.
- **Layering:** Depth is achieved through "Ton-sur-ton" layering—stacking semi-transparent versions of the background color with backdrop blurs (20px-40px) to create glassmorphism effects that feel like heavy crystal rather than plastic.

## Typography

This design system utilizes an aggressive typographic hierarchy to drive the editorial narrative.

- **Fraunces:** Used for all display and headline elements. To achieve the "Luxury" look, use high-contrast variable settings and extreme negative tracking on large sizes. In smaller headlines, increase the weight to "Soft Black" for better legibility against textured backgrounds.
- **Inter:** Used for all functional and body text. The "Tight" aesthetic is achieved by setting tracking to -1% or -2% for all body sizes. This creates a dense, professional block of text that contrasts beautifully with the airy serif headlines.
- **Micro-Copy:** All utility labels and buttons should use Inter in uppercase with slight letter spacing (5%) to differentiate them from narrative content.

## Layout & Spacing

The layout philosophy follows an **Experimental Asymmetric Grid**. Rather than a standard 12-column centered layout, this design system encourages "Golden Ratio" splits (e.g., a 62/38 width split) and staggered vertical positioning.

- **Cinematic Whitespace:** Significant vertical gaps (128px+) between major sections are required to evoke the feeling of a premium physical broadsheet.
- **The "Stagger":** Content blocks should rarely align perfectly on a horizontal axis. Shift secondary elements 24-48px higher or lower than their neighbors to create a "scroll-triggered" motion feel even in static views.
- **Safe Zones:** High-value data should be encased in "Glass" containers that float over the background, anchored by generous internal padding (40px+) to maintain the premium feel.

## Elevation & Depth

Hierarchy is established through **Physical Layering** and **Micro-Shadows**.

1. **Surface 0 (Background):** The textured parchment base (#FAF8F3).
2. **Surface 1 (Floating Cards):** Elements that sit on the base. Use extremely subtle, diffused shadows: `0 4px 20px rgba(74, 107, 82, 0.04)`.
3. **Surface 2 (Glass Overlays):** Interactive feedback layers (menus, tooltips) using a 40px backdrop-blur and a 1px solid border in `rgba(255, 255, 255, 0.5)`.

Avoid heavy drop shadows or harsh outlines. Depth should feel like layers of vellum paper or polished glass stacked atop one another. Use the "Gold/Silk" accent for the highest level of elevation—only for the most critical user action or insight.

## Shapes

The shape language is primarily **Geometric and Soft**. While many luxury brands use sharp corners, this design system uses a "Soft" (0.25rem) radius to feel more approachable and "tactile," like a high-end leather accessory or a smooth stone.

- **Standard Elements:** Use a consistent 4px radius.
- **Glass Containers:** May use 8px (rounded-lg) to emphasize their floating, liquid-like nature.
- **Interactive States:** On hover, shapes may slightly expand or increase their border radius to signal engagement without losing their geometric integrity.

## Components

- **High-End Cards:** Cards should not have visible background colors by default. They are defined by their micro-shadows and 1px "Silk" borders. Content inside is heavily inset with 48px padding.
- **The "Insight" Chip:** Small, pill-shaped indicators for data status. They use the Terracotta (#C77B5C) or Gold (#D4AF37) colors with a 10% opacity background and 100% opacity text.
- **Refined Inputs:** Input fields are minimal underlines (1px) in Deep Forest (#4A6B52). On focus, they transform into a soft-glass container that expands slightly.
- **Elegant Hover States:** Hovering over a list item or card should trigger a "Lift" effect—a slight Y-axis shift (-4px) and an increase in the backdrop blur of the element.
- **Signature Buttons:** Primary buttons are solid Deep Forest (#4A6B52) with white Inter-Bold text. Secondary buttons are Ghost-style with a Gold/Silk (#D4AF37) underline that animates from the center on hover.
- **Narrative Scroll Indicator:** A bespoke component for this system; a thin vertical Gold line that grows as the user scrolls, acting as both a progress bar and a high-end visual anchor.
