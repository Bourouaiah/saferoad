import type { Config } from "tailwindcss";

export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        display: ["Outfit", "Inter", "system-ui", "sans-serif"],
      },
      colors: {
        /* SafeRoad brand tokens (CSS var-driven) */
        background: "var(--background)",
        foreground:  "var(--foreground)",
        border:      "var(--border)",
        input:       "var(--input)",
        ring:        "var(--ring)",
        card: {
          DEFAULT:    "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT:    "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT:    "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT:    "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT:    "#f1ece3",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT:    "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT:    "var(--destructive)",
          foreground: "#ffffff",
        },
        brand: {
          primary:   "#f59e0b",
          secondary: "#8b5cf6",
          accent:    "#10b981",
          danger:    "#ef4444",
          dark:      "#0f1117",
        },
      },
      borderRadius: {
        lg:  "var(--radius-lg, 16px)",
        md:  "var(--radius, 10px)",
        sm:  "6px",
      },
      animation: {
        "fade-in-up":  "fadeInUp 0.7s ease-out forwards",
        float:         "float 4s ease-in-out infinite",
        "pulse-glow":  "pulseGlow 2s ease-in-out infinite",
        spin:          "spin .7s linear infinite",
      },
      keyframes: {
        fadeInUp: {
          from: { opacity: "0", transform: "translateY(30px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%":      { transform: "translateY(-12px)" },
        },
        pulseGlow: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(245,158,11,.4)" },
          "50%":      { boxShadow: "0 0 0 8px rgba(245,158,11,0)" },
        },
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
} satisfies Config;
