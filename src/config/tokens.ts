/**
 * NOVEQ Brand Design Tokens
 * 
 * Single source of truth for design tokens.
 * Calibrated for strict WCAG 2.2 AA contrast compliance.
 * Any future palette updates can be made here and in globals.css.
 */

export const BRAND_TOKENS = {
  colors: {
    // Primary dark background, nav, footer
    inkBlack: '#111111',
    // Deep brand brown, overlays, secondary surfaces
    espresso: '#2A1B15',
    // Supportive brown, borders, select accents
    cocoa: '#5B4033',
    // Primary light canvas / product storytelling
    bone: '#F4F1EA',
    // Clean surfaces / text on dark
    warmWhite: '#FAF8F4',
    // Secondary text on light surfaces (Calibrated to #544942 for WCAG AA contrast on bone)
    mutedTaupe: '#544942',
    // Secondary text on dark surfaces (Calibrated to #D0C6BD for high contrast on ink-black)
    mutedTaupeOnDark: '#D0C6BD',
    // OPTIONAL editorial/product accent ONLY - use sparingly, never as primary UI
    oxblood: '#5A2028',
  },
  typography: {
    primaryFont: 'var(--font-inter)',
    accentFont: 'var(--font-editorial)',
  },
  radii: {
    xs: '0px',
    sm: '2px',
    md: '2px',
    lg: '4px',
  },
  motion: {
    smallUi: '200ms ease',
    editorial: '400ms cubic-bezier(0.16, 1, 0.3, 1)',
  },
} as const;

export type BrandColors = typeof BRAND_TOKENS.colors;
