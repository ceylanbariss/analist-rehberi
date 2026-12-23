import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Backgrounds
        "background-warm": "#E9EDEC",
        "background-tint": "#DCE2E1",

        // Brand — Forest Green
        primary: "#2C5A66",
        "primary-light": "#35707E",
        "primary-container": "#35707E",
        "on-primary": "#ffffff",
        "on-primary-container": "#c5eacb",
        "primary-fixed": "#c7eccc",
        "primary-fixed-dim": "#abcfb1",
        "on-primary-fixed": "#01210e",
        "on-primary-fixed-variant": "#2e4e37",
        "inverse-primary": "#abcfb1",

        // Accent — Terracotta
        secondary: "#9A4A24",
        "secondary-dark": "#74351A",
        "on-secondary": "#ffffff",
        "secondary-container": "#ffaa88",
        "secondary-fixed": "#ffdbce",
        "secondary-fixed-dim": "#ffb598",
        "on-secondary-fixed": "#370e00",
        "on-secondary-fixed-variant": "#71361c",
        "on-secondary-container": "#793c22",

        // Surfaces
        surface: "#E9EDEC",
        "surface-bright": "#faf9f5",
        "surface-dim": "#dadad6",
        "surface-container-lowest": "#ffffff",
        "surface-container-low": "#f4f4f0",
        "surface-container": "#eeeeea",
        "surface-container-high": "#e8e8e4",
        "surface-container-highest": "#e3e3df",
        "surface-variant": "#e3e3df",
        "surface-tint": "#45664d",

        // Text
        "on-surface": "#1C2426",
        "on-surface-variant": "#4B585A",
        "on-background": "#1a1c1a",
        "inverse-surface": "#2f312e",
        "inverse-on-surface": "#f1f1ed",

        // Borders
        "border-soft": "#CBD3D3",
        outline: "#727972",
        "outline-variant": "#c2c8c0",

        // Tertiary (stress/warning)
        tertiary: "#6a4047",
        "tertiary-fixed": "#ffd9dd",
        "tertiary-fixed-dim": "#f1b8bf",
        "on-tertiary": "#ffffff",
        "tertiary-container": "#85575e",
        "on-tertiary-container": "#ffd7dc",
        "on-tertiary-fixed": "#321117",
        "on-tertiary-fixed-variant": "#643b42",

        // Error
        error: "#ba1a1a",
        "on-error": "#ffffff",
        "error-container": "#ffdad6",
        "on-error-container": "#93000a",

        // Dark mode
        "dark-bg": "#1A1F1B",
        "dark-surface": "#232924",
        "dark-text": "#F2EEE6",

        // shadcn compatibility
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      fontFamily: {
        serif: ["Hanken Grotesk Variable", "Arial", "sans-serif"],
        sans: ["Hanken Grotesk Variable", "Arial", "sans-serif"],
        h1: ["Hanken Grotesk Variable", "Arial", "sans-serif"],
        h2: ["Hanken Grotesk Variable", "Arial", "sans-serif"],
        "display-xl": ["Hanken Grotesk Variable", "Arial", "sans-serif"],
        "display-lg": ["Hanken Grotesk Variable", "Arial", "sans-serif"],
        "body-md": ["Hanken Grotesk Variable", "Arial", "sans-serif"],
        "body-lg": ["Hanken Grotesk Variable", "Arial", "sans-serif"],
        "label-caps": ["Hanken Grotesk Variable", "Arial", "sans-serif"],
      },
      fontSize: {
        "display-xl": ["72px", { lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "600" }],
        "display-lg": ["56px", { lineHeight: "1.15", fontWeight: "600" }],
        h1: ["44px", { lineHeight: "1.2", fontWeight: "500" }],
        h2: ["28px", { lineHeight: "1.3", fontWeight: "500" }],
        "body-lg": ["18px", { lineHeight: "1.6", fontWeight: "400" }],
        "body-md": ["16px", { lineHeight: "1.5", fontWeight: "400" }],
        "label-caps": ["12px", { lineHeight: "1", fontWeight: "600" }],
      },
      spacing: {
        "section-gap": "8rem",
        "content-gap": "4rem",
        "card-padding": "2rem",
        "grid-gutter": "2rem",
        "reading-column": "640px",
        "container-max": "1280px",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        editorial: "0 4px 20px -4px rgba(74, 107, 82, 0.08)",
        card: "0 2px 8px rgba(26, 26, 26, 0.06)",
        "card-hover": "0 4px 16px rgba(26, 26, 26, 0.08)",
        warm: "0 8px 24px rgba(199, 123, 92, 0.15)",
      },
      maxWidth: {
        reading: "640px",
        content: "1080px",
        wide: "1280px",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
