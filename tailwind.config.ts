import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary Colors - Rhosyn Red (Welsh Rose Heritage)
        rhosyn: {
          red: "#B22234",
          crimson: "#8B0000",
          rose: "#DC143C",
          light: "#E8505B",
          tint: "var(--rhosyn-tint)",
        },
        // Secondary Colors - GSD Black & Tan
        gsd: {
          black: "#0d0d0d",
          charcoal: "#1a1a1a",
          graphite: "var(--gsd-graphite)",
          tan: "#C4A35A",
          mahogany: "#8B4513",
          copper: "#B87333",
        },
        // Accent Colors - Championship Gold
        gold: {
          DEFAULT: "#D4AF37",
          light: "#E5C158",
          dark: "#B8960C",
        },
        // Functional Colors
        health: {
          green: "#228B22",
          "green-light": "#2E8B57",
        },
        // Neutral Colors - Warm Tones
        cream: {
          DEFAULT: "#FDF5E6",
          light: "#FFFAF0",
        },
        "rose-tint": "#FFF5F5",
        "warm-white": "#FEFEFE",
        "soft-gray": "#F5F0EB",
        hairline: "var(--hairline)",
        // Text Colors
        text: {
          primary: "#1a1a1a",
          secondary: "#4a4a4a",
          muted: "#6a6a6a",
          light: "#888888",
          "on-dark": "#F5F0EB",
        },
      },
      fontFamily: {
        display: ["var(--font-cormorant)", "Georgia", "serif"],
        body: ["var(--font-montserrat)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      fontSize: {
        // Heading Scale with clamp
        h1: [
          "clamp(2.5rem, 6vw, 5rem)",
          { lineHeight: "1.2", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        h2: [
          "clamp(2rem, 4vw, 3.5rem)",
          { lineHeight: "1.2", letterSpacing: "-0.01em", fontWeight: "600" },
        ],
        h3: [
          "clamp(1.5rem, 3vw, 2rem)",
          { lineHeight: "1.3", fontWeight: "600" },
        ],
        h4: [
          "clamp(1.25rem, 2vw, 1.5rem)",
          { lineHeight: "1.4", fontWeight: "600" },
        ],
      },
      spacing: {
        xs: "0.25rem", // 4px
        sm: "0.5rem", // 8px
        md: "1rem", // 16px
        lg: "2rem", // 32px
        xl: "3rem", // 48px
        "2xl": "5rem", // 80px
        "3xl": "8rem", // 128px
      },
      boxShadow: {
        sm: "0 1px 3px rgba(0,0,0,0.08)",
        md: "0 4px 12px rgba(0,0,0,0.1)",
        lg: "0 10px 40px rgba(0,0,0,0.12)",
        xl: "0 20px 60px rgba(0,0,0,0.15)",
        gold: "0 4px 20px rgba(212, 175, 55, 0.3)",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
        bounce: "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
        elegant: "cubic-bezier(0.23, 1, 0.32, 1)",
      },
      animation: {
        "fade-in": "fadeIn 0.8s var(--ease-elegant) forwards",
        "fade-in-up": "fadeInUp 0.8s var(--ease-elegant) forwards",
        "fade-in-left": "fadeInLeft 0.8s var(--ease-elegant) forwards",
        "fade-in-right": "fadeInRight 0.8s var(--ease-elegant) forwards",
        shimmer: "shimmer 3s linear infinite",
        "scroll-pulse": "scrollPulse 2s ease-in-out infinite",
        "hero-image": "heroImageFade 1.5s ease-out 0.3s forwards",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        fadeInLeft: {
          "0%": { opacity: "0", transform: "translateX(-40px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        fadeInRight: {
          "0%": { opacity: "0", transform: "translateX(40px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% center" },
          "100%": { backgroundPosition: "-200% center" },
        },
        scrollPulse: {
          "0%, 100%": { transform: "scaleY(1)", opacity: "0.5" },
          "50%": { transform: "scaleY(0.7)", opacity: "1" },
        },
        heroImageFade: {
          "0%": { opacity: "0" },
          "100%": { opacity: "0.7" },
        },
      },
      borderRadius: {
        sm: "2px",
        md: "4px",
        lg: "1rem",
        xl: "1rem",
        pill: "9999px",
      },
      maxWidth: {
        container: "1400px",
        narrow: "900px",
      },
      backgroundImage: {
        "dark-pattern": `
          radial-gradient(circle at 10% 20%, rgba(178, 34, 52, 0.15) 0%, transparent 40%),
          radial-gradient(circle at 90% 80%, rgba(212, 175, 55, 0.1) 0%, transparent 40%)
        `,
        "gold-gradient": "linear-gradient(135deg, #D4AF37 0%, #B8960C 100%)",
        "gold-shimmer":
          "linear-gradient(90deg, #D4AF37 0%, #E5C158 50%, #D4AF37 100%)",
      },
    },
  },
  plugins: [],
};

export default config;
