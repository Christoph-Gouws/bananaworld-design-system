import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import animate from "tailwindcss-animate";

// The render gallery's Tailwind 3 config. Copied from bananaworld-ph/tailwind.config.ts (itself the DC copy) so a kit part
// draws here exactly as it does in the apps. Names map to the kit's CSS variables; a theme overrides the accent family only.
// Keep it in step with the apps' copy: a class one app resolves and this file does not would draw differently here.
// Tailwind's file globs take forward slashes, also on Windows.
const here = dirname(fileURLToPath(import.meta.url)).replaceAll("\\", "/");

const config = {
  content: [
    // The kit source and the gallery itself.
    `${here}/../../../src/**/*.{ts,tsx}`,
    `${here}/**/*.{ts,tsx,html}`,
  ],
  darkMode: ["class"],
  theme: {
    container: { center: true, padding: "1.5rem" },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
      },
      // Two steps the floor mockups draw (a 72 px roster tile, an 84 px waste reason button) that the default scale lacks; adds a class, changes none the kit uses.
      spacing: { 18: "4.5rem", 21: "5.25rem" },
      fontSize: {
        "2xs": "0.6875rem",
      },
      colors: {
        bg: "var(--color-bg)",
        surface: "var(--color-surface)",
        "surface-muted": "var(--color-surface-muted)",
        "surface-sunken": "var(--color-surface-sunken)",
        border: "var(--color-border)",
        "border-strong": "var(--color-border-strong)",
        ring: "var(--color-ring)",
        fg: "var(--color-fg)",
        "fg-muted": "var(--color-fg-muted)",
        "fg-subtle": "var(--color-fg-subtle)",
        "fg-on-accent": "var(--color-fg-on-accent)",
        accent: {
          DEFAULT: "var(--color-accent)",
          hover: "var(--color-accent-hover)",
          subtle: "var(--color-accent-subtle)",
        },
        success: {
          DEFAULT: "var(--color-success)",
          subtle: "var(--color-success-subtle)",
          fg: "var(--color-success-fg)",
        },
        warning: {
          DEFAULT: "var(--color-warning)",
          subtle: "var(--color-warning-subtle)",
          fg: "var(--color-warning-fg)",
        },
        danger: {
          DEFAULT: "var(--color-danger)",
          subtle: "var(--color-danger-subtle)",
          fg: "var(--color-danger-fg)",
        },
        info: {
          DEFAULT: "var(--color-info)",
          subtle: "var(--color-info-subtle)",
          fg: "var(--color-info-fg)",
        },
        neutral: {
          DEFAULT: "var(--color-neutral)",
          subtle: "var(--color-neutral-subtle)",
          fg: "var(--color-neutral-fg)",
        },
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        DEFAULT: "var(--radius-md)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        "2xl": "var(--radius-2xl)",
      },
      boxShadow: {
        xs: "var(--shadow-xs)",
        sm: "var(--shadow-sm)",
        DEFAULT: "var(--shadow-md)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        focus: "var(--shadow-focus)",
      },
      transitionDuration: {
        fast: "var(--motion-duration-fast)",
        DEFAULT: "var(--motion-duration-default)",
        slow: "var(--motion-duration-slow)",
      },
      transitionTimingFunction: {
        DEFAULT: "var(--motion-ease-out)",
      },
      keyframes: {
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-out": {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-down": {
          from: { opacity: "0", transform: "translateY(-4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
      },
      animation: {
        "fade-in": "fade-in var(--motion-duration-default) var(--motion-ease-out)",
        "fade-out": "fade-out var(--motion-duration-fast) var(--motion-ease-out)",
        "slide-up": "slide-up 200ms var(--motion-ease-out)",
        "slide-down": "slide-down 200ms var(--motion-ease-out)",
        "pulse-soft": "pulse-soft 2s ease-in-out infinite",
      },
    },
  },
  plugins: [animate],
};

export default config;
