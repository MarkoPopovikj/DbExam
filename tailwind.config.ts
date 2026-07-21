import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: "selector",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        primary: {
          50: '#fbf8ef',
          100: '#f6eed6',
          200: '#ecdaa9',
          300: '#e1c378',
          400: '#d8ae53',
          500: '#cd9935',
          600: '#b57d2a',
          700: '#925f25',
          800: '#784c24',
          900: '#664021',
          950: '#3a2210',
        },
        accent: {
          50: "#f2f8ed",
          100: "#e5f1da",
          200: "#cae3b5",
          300: "#b0d590",
          400: "#96c76b",
          500: "#7cb946",
          600: "#639438",
          700: "#4a6f2a",
          800: "#314a1c",
          900: "#19250e",
          950: "#111a0a",
        },
        evergreen: {
          50: "#edf7ed",
          100: "#dcefdc",
          200: "#b9dfb9",
          300: "#95d095",
          400: "#72c072",
          500: "#4fb04f",
          600: "#3f8d3f",
          700: "#2f6a2f",
          800: "#204620",
          900: "#102310",
          950: "#0b190b",
        },
        hunter: {
          50: "#eff6ee",
          100: "#dfeedd",
          200: "#bfddbb",
          300: "#9fcc99",
          400: "#7fbb77",
          500: "#5faa55",
          600: "#4c8844",
          700: "#396633",
          800: "#264422",
          900: "#132211",
          950: "#0d180c",
        },
        fern: {
          50: "#f2f8ed",
          100: "#e5f1da",
          200: "#cae3b5",
          300: "#b0d590",
          400: "#96c76b",
          500: "#7cb946",
          600: "#639438",
          700: "#4a6f2a",
          800: "#314a1c",
          900: "#19250e",
          950: "#111a0a",
        },
        palm: {
          50: "#f4f6ee",
          100: "#e9eedd",
          200: "#d3ddbb",
          300: "#bdcc99",
          400: "#a6bb77",
          500: "#90aa55",
          600: "#738844",
          700: "#576633",
          800: "#3a4422",
          900: "#1d2211",
          950: "#14180c",
        },
        lime: {
          50: "#fbfce8",
          100: "#f6f9d2",
          200: "#edf4a4",
          300: "#e4ee77",
          400: "#dbe949",
          500: "#d2e31c",
          600: "#a8b616",
          700: "#7e8811",
          800: "#545b0b",
          900: "#2a2d06",
          950: "#1d2004",
        },
      },
      screens: {
        xl: "1400px",
        "3xl": "1640px",
      },
      keyframes: {
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        collapseDown: {
          from: { maxHeight: "0", opacity: "0" },
          to: { maxHeight: "500px", opacity: "1" },
        },
        collapseUp: {
          from: { maxHeight: "500px", opacity: "1" },
          to: { maxHeight: "0", opacity: "0" },
        },
        slideDownAndFade: {
          from: { opacity: "0", transform: "translateY(-6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideLeftAndFade: {
          from: { opacity: "0", transform: "translateX(6px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        slideUpAndFade: {
          from: { opacity: "0", transform: "translateY(6px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        slideRightAndFade: {
          from: { opacity: "0", transform: "translateX(-6px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        dialogOverlayShow: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        dialogContentShow: {
          from: {
            opacity: "0",
            transform: "translate(-50%, -45%) scale(0.95)",
          },
          to: { opacity: "1", transform: "translate(-50%, -50%) scale(1)" },
        },
        drawerSlideLeftAndFade: {
          from: { opacity: "0", transform: "translateX(50%)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        skeletonFadeOut: {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
      },
      animation: {
        shimmer: "shimmer 1.5s infinite linear",
        "fade-in-scale": "fadeInScale 0.4s ease-out forwards",
        collapseDown: "collapseDown 400ms ease-out forwards",
        collapseUp: "collapseUp 300ms ease-in forwards",
        slideDownAndFade:
          "slideDownAndFade 150ms cubic-bezier(0.16, 1, 0.3, 1)",
        slideLeftAndFade:
          "slideLeftAndFade 150ms cubic-bezier(0.16, 1, 0.3, 1)",
        slideUpAndFade: "slideUpAndFade 150ms cubic-bezier(0.16, 1, 0.3, 1)",
        slideRightAndFade:
          "slideRightAndFade 150ms cubic-bezier(0.16, 1, 0.3, 1)",
        drawerSlideLeftAndFade:
          "drawerSlideLeftAndFade 150ms cubic-bezier(0.16, 1, 0.3, 1)",
        dialogOverlayShow:
          "dialogOverlayShow 150ms cubic-bezier(0.16, 1, 0.3, 1)",
        dialogContentShow:
          "dialogContentShow 150ms cubic-bezier(0.16, 1, 0.3, 1)",
        skeletonFadeOut: "skeletonFadeOut 200ms ease-out forwards",
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
}

export default config
