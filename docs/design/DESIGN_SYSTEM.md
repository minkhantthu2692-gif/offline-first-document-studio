# Design System

## Modes
Light, Dark, System.

## Palette families
Blue, Violet, Emerald, Rose, Orange, Cyan, Indigo, Teal, Amber, Slate.
Each palette must define semantic tokens for light and dark modes. Avoid hardcoded colors in feature components.

## Token scales
- Spacing: 4, 8, 12, 16, 20, 24, 32, 40, 48 px.
- Typography: 12, 14, 16, 18, 20, 24, 28, 32 px.
- Radius: 4, 8, 12, 16 px.
- Toolbar target: 48 px.
- Status bar target: 28 px.

## Layout
Three resizable regions: source/document tree, editor canvas, AI/tools sidebar. Persist panel widths and enforce min/max sizes. Keyboard navigation and accessible focus states are required.

## Visual direction
Professional, flat, minimal. Blur is optional and must have a no-blur mode. Motion should be restrained and respect reduced-motion preferences. No arbitrary per-component design values.
