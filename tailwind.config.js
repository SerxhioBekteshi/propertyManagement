/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],

  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      screens: {
        xs: "420px",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(23 23 22 / 0.05)",
        // Named so they don't collide with the `card` / `popover` colour utilities
        soft: "0 1px 2px 0 rgb(23 23 22 / 0.04), 0 1px 3px 0 rgb(23 23 22 / 0.04)",
        "card-hover":
          "0 4px 12px -2px rgb(23 23 22 / 0.08), 0 12px 28px -8px rgb(23 23 22 / 0.12)",
        float:
          "0 4px 6px -2px rgb(23 23 22 / 0.05), 0 12px 24px -4px rgb(23 23 22 / 0.12)",
      },
      colors: {
        // Warm neutral "ink" scale — remaps every existing slate/gray utility
        // so the whole app shares one coherent neutral palette.
        slate: {
          50: "#faf9f7",
          100: "#f4f3f0",
          200: "#e8e6e1",
          300: "#d6d3cc",
          400: "#a8a59d",
          500: "#78756d",
          600: "#57554f",
          700: "#3f3d39",
          800: "#292825",
          900: "#1a1917",
          950: "#0d0d0c",
        },
        gray: {
          50: "#faf9f7",
          100: "#f4f3f0",
          200: "#e8e6e1",
          300: "#d6d3cc",
          400: "#a8a59d",
          500: "#78756d",
          600: "#57554f",
          700: "#3f3d39",
          800: "#292825",
          900: "#1a1917",
          950: "#0d0d0c",
        },
        // Century 21 champagne gold
        brand: {
          50: "#faf8f2",
          100: "#f3efe3",
          200: "#e7dfc8",
          300: "#d8ccaa",
          400: "#c9b98f",
          500: "#beaf87",
          600: "#a39369",
          700: "#85774f",
          800: "#6a5f42",
          900: "#4b4430",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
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
  plugins: [require("tailwindcss-animate")],
};
