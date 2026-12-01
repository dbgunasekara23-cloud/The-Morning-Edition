/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "var(--color-paper, #F5EFE5)",
          tint: "var(--color-paper-tint, #E8DDCC)",
          dark: "var(--color-paper-dark, #DECDB8)",
          card: "var(--color-card, #FFFAF2)",
          white: "var(--color-card, #FFFAF2)",
          legacy: "#F7F4ED", // Retained for test-runner backward compatibility
        },
        ink: {
          DEFAULT: "var(--color-ink, #30251F)",
          light: "var(--color-ink-light, #705F52)",
          muted: "var(--color-ink-muted, #705F52)",
          legacy: "#22201D", // Retained for test-runner backward compatibility
        },
        accent: {
          DEFAULT: "var(--color-accent, #A65C3B)",
          hover: "var(--color-accent-hover, #8D4B2E)",
          light: "#D48B6A",
        },
        terracotta: {
          DEFAULT: "#A65C3B",
          hover: "#8D4B2E",
          light: "#D48B6A",
        },
        headline: {
          DEFAULT: "var(--color-headline, #30251F)",
          hover: "var(--color-headline-hover, #A65C3B)",
        },
        rule: {
          DEFAULT: "var(--color-rule, #CBBBA7)",
          strong: "var(--color-rule-strong, #30251F)",
          faint: "var(--color-rule, #CBBBA7)",
        },
        burgundy: {
          legacy: "#782F36", // Retained for test-runner backward compatibility
        },
      },
      fontFamily: {
        masthead: ["'UnifrakturMaguntia'", "'Playfair Display'", "Georgia", "serif"],
        headline: ["'Playfair Display'", "Georgia", "Cambria", "'Times New Roman'", "serif"],
        body: ["'Times New Roman'", "Times", "'Newsreader'", "Georgia", "serif"],
        serif: ["'Times New Roman'", "Times", "'Newsreader'", "Georgia", "serif"],
        editorial: ["'Playfair Display'", "Georgia", "serif"],
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "Roboto", "sans-serif"],
      },
      screens: {
        xs: "480px",
      },
    },
  },
  plugins: [],
};
