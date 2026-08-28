---
name: Kinetic Trust
colors:
  surface: '#f8f9fb'
  surface-dim: '#d9dadc'
  surface-bright: '#f8f9fb'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f3f4f6'
  surface-container: '#edeef0'
  surface-container-high: '#e7e8ea'
  surface-container-highest: '#e1e2e4'
  on-surface: '#191c1e'
  on-surface-variant: '#44474d'
  inverse-surface: '#2e3132'
  inverse-on-surface: '#f0f1f3'
  outline: '#75777e'
  outline-variant: '#c5c6ce'
  surface-tint: '#4e5f7e'
  primary: '#031632'
  on-primary: '#ffffff'
  primary-container: '#1a2b48'
  on-primary-container: '#8293b5'
  inverse-primary: '#b6c7eb'
  secondary: '#855300'
  on-secondary: '#ffffff'
  secondary-container: '#fea619'
  on-secondary-container: '#684000'
  tertiary: '#0f1722'
  on-tertiary: '#ffffff'
  tertiary-container: '#242b37'
  on-tertiary-container: '#8b92a1'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#d7e2ff'
  primary-fixed-dim: '#b6c7eb'
  on-primary-fixed: '#081b38'
  on-primary-fixed-variant: '#374765'
  secondary-fixed: '#ffddb8'
  secondary-fixed-dim: '#ffb95f'
  on-secondary-fixed: '#2a1700'
  on-secondary-fixed-variant: '#653e00'
  tertiary-fixed: '#dce2f3'
  tertiary-fixed-dim: '#c0c7d6'
  on-tertiary-fixed: '#151c27'
  on-tertiary-fixed-variant: '#404754'
  background: '#f8f9fb'
  on-background: '#191c1e'
  surface-variant: '#e1e2e4'
typography:
  headline-xl:
    fontFamily: Inter
    fontSize: 40px
    fontWeight: '700'
    lineHeight: 48px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Inter
    fontSize: 32px
    fontWeight: '600'
    lineHeight: 40px
    letterSpacing: -0.01em
  headline-lg-mobile:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '600'
    lineHeight: 36px
  headline-md:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  base: 4px
  xs: 8px
  sm: 16px
  md: 24px
  lg: 40px
  xl: 64px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 48px
---

## Brand & Style

The design system is anchored in a **Corporate / Modern** aesthetic that balances the logistical precision of a moving service with the approachability of a high-end SaaS product. The personality is authoritative yet empathetic, designed to reduce the cognitive load and stress associated with relocation.

The visual language utilizes high-quality whitespace and a structured information hierarchy to evoke a sense of order. By blending a professional "Trust-First" foundation with energetic accent moments, the UI remains efficient and clear. The style is characterized by "soft precision"—sharp layouts softened by approachable radiuses and subtle, natural depth.

## Colors

This design system utilizes a high-contrast palette to ensure accessibility and clarity during complex tasks.

- **Primary (Deep Navy):** Used for global navigation, primary headings, and core brand moments. It represents stability and professional reliability.
- **Accent (Warm Amber):** Reserved for primary calls-to-action (CTAs), progress indicators, and alerts. It provides a warm, high-energy contrast to the cool navy tones.
- **Neutral (Soft Warm Gray):** Applied to page backgrounds to reduce glare and provide a calm canvas for white surface containers.
- **Surface (Clean White):** Used for cards, modals, and input fields to differentiate interactive content from the background.

## Typography

The design system exclusively uses **Inter** for its neutral, systematic qualities and exceptional legibility at small sizes. 

- **Hierarchy:** Use `headline-xl` sparingly for landing hero sections. `headline-lg` and `headline-md` should guide the user through logistics dashboards.
- **Body Text:** Use `body-md` for standard informational text. `body-sm` is reserved for secondary metadata or helper text within forms.
- **Labels:** Use uppercase `label-md` for small section headers or table headers to create clear visual separation from data.

## Layout & Spacing

The layout follows a **Fixed Grid** philosophy for desktop to maintain a professional, organized structure, and a **Fluid Grid** for mobile devices.

- **Grid:** 12-column grid for desktop (max-width 1280px) with 24px gutters.
- **Rhythm:** A 4px baseline scale ensures consistent vertical rhythm. Use `md` (24px) for most component spacing and `lg` (40px) for section breathing room.
- **Responsive Behavior:** On mobile, margins shrink to 16px. Elements that are side-by-side on desktop (like data cards) should stack vertically to prioritize readability.

## Elevation & Depth

This design system uses **Ambient Shadows** on top of **Tonal Layers** to create a sense of physical organization.

- **Base Layer:** Background (Soft Warm Gray) is the lowest level.
- **Surface Layer:** Cards and containers (White) use a very soft, diffused shadow: `0px 4px 20px rgba(26, 43, 72, 0.05)`.
- **Active Layer:** Floating elements like modals or dropdowns use a more pronounced shadow to indicate focus: `0px 10px 30px rgba(26, 43, 72, 0.12)`.
- **Interaction:** Buttons should subtly lift on hover, increasing the shadow spread slightly to provide tactile feedback.

## Shapes

The shape language is defined by **Rounded (0.5rem / 8px-10px)** corners. This specific radius is used to bridge the gap between "sharp/technical" and "soft/friendly."

- **Standard Elements:** Buttons, input fields, and checkboxes use the base 8px-10px radius.
- **Large Elements:** Content cards and modals utilize `rounded-lg` (16px) to frame information more softly.
- **Small Elements:** Tooltips and tags use `rounded-sm` (4px) to maintain clarity at scale.

## Components

### Buttons
- **Primary:** Deep Navy background with White text. Bold weight. High-contrast focus state with a 2px offset border.
- **Action:** Warm Amber background with Deep Navy text for maximum "Stress-Free" visibility on key conversion steps.
- **Secondary:** Transparent background with a 1px Navy border.

### Interactive Checklists
Checklists are a core component for a moving platform. Items should use the Primary color for the checkmark when completed, with a subtle strike-through and 50% opacity for the label text to provide clear visual satisfaction of progress.

### Progress Bars
Utilize a 2-tier height system. Large 12px bars for "Move Completion" and slim 4px bars for sub-tasks. Always use the Warm Amber accent for the fill color.

### Data-Rich Cards
Cards feature a 1px border (`#E5E7EB`) and the standard soft shadow. Header areas within cards should be separated by a light gray horizontal rule to keep logistics data organized.

### Input Fields
Fields must have a clear 16px internal padding and a 1px border that thickens and changes to Deep Navy on focus. Error states must use a bright red with a corresponding error icon for accessibility.