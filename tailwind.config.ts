import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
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
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        info: {
          DEFAULT: "hsl(var(--info))",
          foreground: "hsl(var(--info-foreground))",
        },
        profit: "hsl(var(--profit))",
        loss: "hsl(var(--loss))",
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
      boxShadow: {
        'glow': 'var(--shadow-glow)',
        'card': 'var(--shadow-md)',
        'card-hover': 'var(--shadow-xl)',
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
          "fade-in": {
            from: { opacity: "0", transform: "translateY(10px)" },
            to: { opacity: "1", transform: "translateY(0)" },
          },
          "fade-out": {
            from: { opacity: "1", transform: "translateY(0)" },
            to: { opacity: "0", transform: "translateY(10px)" },
          },
          "slide-in-left": {
            from: { opacity: "0", transform: "translateX(-20px)" },
            to: { opacity: "1", transform: "translateX(0)" },
          },
          "slide-in-right": {
            from: { opacity: "0", transform: "translateX(20px)" },
            to: { opacity: "1", transform: "translateX(0)" },
          },
          "scale-in": {
            from: { opacity: "0", transform: "scale(0.95)" },
            to: { opacity: "1", transform: "scale(1)" },
          },
          "bounce-in": {
            "0%": { opacity: "0", transform: "scale(0.3)" },
            "50%": { transform: "scale(1.05)" },
            "70%": { transform: "scale(0.9)" },
            "100%": { opacity: "1", transform: "scale(1)" },
          },
          "spin-slow": {
            from: { transform: "rotate(0deg)" },
            to: { transform: "rotate(360deg)" },
          },
          "pulse-soft": {
            "0%, 100%": { opacity: "1" },
            "50%": { opacity: "0.7" },
          },
          "wiggle": {
            "0%, 100%": { transform: "rotate(-3deg)" },
            "50%": { transform: "rotate(3deg)" },
          },
          "counter": {
            from: { "--num": "0" },
            to: { "--num": "var(--target)" },
          },
          "shimmer": {
            "0%": { backgroundPosition: "-200% 0" },
            "100%": { backgroundPosition: "200% 0" },
          },
          "gradient-x": {
            "0%, 100%": { backgroundPosition: "0% 50%" },
            "50%": { backgroundPosition: "100% 50%" },
          },
          "gradient-y": {
            "0%, 100%": { backgroundPosition: "50% 0%" },
            "50%": { backgroundPosition: "50% 100%" },
          },
          "gradient-xy": {
            "0%, 100%": { backgroundPosition: "0% 0%" },
            "25%": { backgroundPosition: "100% 0%" },
            "50%": { backgroundPosition: "100% 100%" },
            "75%": { backgroundPosition: "0% 100%" },
          },
          "float": {
            "0%, 100%": { transform: "translateY(0)" },
            "50%": { transform: "translateY(-10px)" },
          },
          "glow-pulse": {
            "0%, 100%": { boxShadow: "0 0 5px currentColor, 0 0 10px currentColor, 0 0 15px currentColor" },
            "50%": { boxShadow: "0 0 10px currentColor, 0 0 20px currentColor, 0 0 30px currentColor" },
          },
          "blob": {
            "0%": { transform: "translate(0px, 0px) scale(1)" },
            "33%": { transform: "translate(30px, -50px) scale(1.1)" },
            "66%": { transform: "translate(-20px, 20px) scale(0.9)" },
            "100%": { transform: "translate(0px, 0px) scale(1)" },
          },
          "morph": {
            "0%": { borderRadius: "60% 40% 30% 70%/60% 30% 70% 40%" },
            "50%": { borderRadius: "30% 60% 70% 40%/50% 60% 30% 60%" },
            "100%": { borderRadius: "60% 40% 30% 70%/60% 30% 70% 40%" },
          },
          "tilt": {
            "0%, 50%, 100%": { transform: "rotate(0deg)" },
            "25%": { transform: "rotate(1deg)" },
            "75%": { transform: "rotate(-1deg)" },
          },
          "heartbeat": {
            "0%": { transform: "scale(1)" },
            "14%": { transform: "scale(1.1)" },
            "28%": { transform: "scale(1)" },
            "42%": { transform: "scale(1.1)" },
            "70%": { transform: "scale(1)" },
          },
          "jello": {
            "0%, 100%": { transform: "scale3d(1, 1, 1)" },
            "30%": { transform: "scale3d(1.25, 0.75, 1)" },
            "40%": { transform: "scale3d(0.75, 1.25, 1)" },
            "50%": { transform: "scale3d(1.15, 0.85, 1)" },
            "65%": { transform: "scale3d(0.95, 1.05, 1)" },
            "75%": { transform: "scale3d(1.05, 0.95, 1)" },
          },
          "rubber-band": {
            "0%": { transform: "scale3d(1, 1, 1)" },
            "30%": { transform: "scale3d(1.25, 0.75, 1)" },
            "40%": { transform: "scale3d(0.75, 1.25, 1)" },
            "50%": { transform: "scale3d(1.15, 0.85, 1)" },
            "65%": { transform: "scale3d(0.95, 1.05, 1)" },
            "75%": { transform: "scale3d(1.05, 0.95, 1)" },
            "100%": { transform: "scale3d(1, 1, 1)" },
          },
          "swing": {
            "20%": { transform: "rotate3d(0, 0, 1, 15deg)" },
            "40%": { transform: "rotate3d(0, 0, 1, -10deg)" },
            "60%": { transform: "rotate3d(0, 0, 1, 5deg)" },
            "80%": { transform: "rotate3d(0, 0, 1, -5deg)" },
            "100%": { transform: "rotate3d(0, 0, 1, 0deg)" },
          },
          "tada": {
            "0%": { transform: "scale3d(1, 1, 1)" },
            "10%, 20%": { transform: "scale3d(0.9, 0.9, 0.9) rotate3d(0, 0, 1, -3deg)" },
            "30%, 50%, 70%, 90%": { transform: "scale3d(1.1, 1.1, 1.1) rotate3d(0, 0, 1, 3deg)" },
            "40%, 60%, 80%": { transform: "scale3d(1.1, 1.1, 1.1) rotate3d(0, 0, 1, -3deg)" },
            "100%": { transform: "scale3d(1, 1, 1)" },
          },
          "flip": {
            "0%": { transform: "perspective(400px) scale3d(1, 1, 1) translate3d(0, 0, 0) rotate3d(0, 1, 0, -360deg)", animationTimingFunction: "ease-out" },
            "40%": { transform: "perspective(400px) scale3d(1, 1, 1) translate3d(0, 0, 150px) rotate3d(0, 1, 0, -190deg)", animationTimingFunction: "ease-out" },
            "50%": { transform: "perspective(400px) scale3d(1, 1, 1) translate3d(0, 0, 150px) rotate3d(0, 1, 0, -170deg)", animationTimingFunction: "ease-in" },
            "80%": { transform: "perspective(400px) scale3d(0.95, 0.95, 0.95) translate3d(0, 0, 0) rotate3d(0, 1, 0, 0deg)", animationTimingFunction: "ease-in" },
            "100%": { transform: "perspective(400px) scale3d(1, 1, 1) translate3d(0, 0, 0) rotate3d(0, 1, 0, 0deg)", animationTimingFunction: "ease-in" },
          },
          "ripple": {
            "0%": { transform: "scale(0)", opacity: "0.5" },
            "100%": { transform: "scale(4)", opacity: "0" },
          },
          "ping-slow": {
            "75%, 100%": { transform: "scale(2)", opacity: "0" },
          },
          "border-dance": {
            "0%, 100%": { borderColor: "hsl(217, 91%, 60%)" },
            "25%": { borderColor: "hsl(173, 80%, 40%)" },
            "50%": { borderColor: "hsl(142, 76%, 36%)" },
            "75%": { borderColor: "hsl(25, 95%, 53%)" },
          },
          "text-gradient": {
            "0%, 100%": { backgroundPosition: "0% 50%" },
            "50%": { backgroundPosition: "100% 50%" },
          },
          "icon-bounce": {
            "0%, 100%": { transform: "translateY(0)" },
            "50%": { transform: "translateY(-5px)" },
          },
        },
        animation: {
          "accordion-down": "accordion-down 0.2s ease-out",
          "accordion-up": "accordion-up 0.2s ease-out",
          "fade-in": "fade-in 0.3s ease-out forwards",
          "fade-out": "fade-out 0.3s ease-out forwards",
          "slide-in-left": "slide-in-left 0.4s ease-out forwards",
          "slide-in-right": "slide-in-right 0.4s ease-out forwards",
          "scale-in": "scale-in 0.3s ease-out forwards",
          "bounce-in": "bounce-in 0.5s ease-out forwards",
          "spin-slow": "spin-slow 3s linear infinite",
          "pulse-soft": "pulse-soft 2s ease-in-out infinite",
          "wiggle": "wiggle 0.3s ease-in-out",
          "shimmer": "shimmer 2s linear infinite",
          "gradient-x": "gradient-x 3s ease infinite",
          "gradient-y": "gradient-y 3s ease infinite",
          "gradient-xy": "gradient-xy 5s ease infinite",
          "float": "float 3s ease-in-out infinite",
          "glow-pulse": "glow-pulse 2s ease-in-out infinite",
          "blob": "blob 7s infinite",
          "morph": "morph 8s ease-in-out infinite",
          "tilt": "tilt 10s infinite linear",
          "heartbeat": "heartbeat 1.5s ease-in-out infinite",
          "jello": "jello 1s",
          "rubber-band": "rubber-band 1s",
          "swing": "swing 1s ease-out",
          "tada": "tada 1s ease-in-out",
          "flip": "flip 1s ease-in-out",
          "ripple": "ripple 1s cubic-bezier(0, 0.2, 0.8, 1)",
          "ping-slow": "ping-slow 2s cubic-bezier(0, 0, 0.2, 1) infinite",
          "border-dance": "border-dance 4s linear infinite",
          "text-gradient": "text-gradient 3s ease infinite",
          "icon-bounce": "icon-bounce 2s ease-in-out infinite",
        },
      transitionTimingFunction: {
        'bounce-in': 'cubic-bezier(0.68, -0.55, 0.265, 1.55)',
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
