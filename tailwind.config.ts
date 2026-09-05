import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: {
          light: "#617E83",
          DEFAULT: "var(--primary)",
          dark: "var(--primary-dark)",
        },
        secondary: {
          light: "#D8B4A0",
          DEFAULT: "var(--secondary)",
          dark: "var(--secondary-dark)",
        },
        beige: {
          light: "#FAF9F6",
          DEFAULT: "var(--beige)",
          dark: "var(--beige-dark)",
        },
      },
      fontFamily: {
        serif: ["Playfair Display", "var(--font-playfair)", "serif"],
        sans: ["Inter", "var(--font-lato)", "sans-serif"],
        "serif-alt": ["Cormorant Garamond", "serif"],
      },
      fontSize: {
        "h1": ["clamp(30px, 5vw, 56px)", { lineHeight: "1.2", letterSpacing: "0.04em" }],
        "h2": ["clamp(26px, 4vw, 42px)", { lineHeight: "1.2", letterSpacing: "0.04em" }],
        "h3": ["clamp(22px, 3vw, 32px)", { lineHeight: "1.3", letterSpacing: "0.04em" }],
        "h4": ["clamp(20px, 2.5vw, 26px)", { lineHeight: "1.3", letterSpacing: "0.03em" }],
        "body": ["clamp(16px, 1.5vw, 18px)", { lineHeight: "1.7" }],
      },
      animation: {
        'fade-in': 'fadeIn 1s ease-out forwards',
        'slide-up': 'slideUp 0.8s ease-out forwards',
        'scale-in': 'scaleIn 0.5s ease-out forwards',
        'shimmer': 'shimmer 2s linear infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(30px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
};
export default config;
