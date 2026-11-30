import type { Config } from 'tailwindcss';

/**
 * Glass theme ("Liquid Glass", iOS-style blur) with a user-chosen accent.
 *
 * The `slate` and `blue` ramps are deliberately RE-TINTED rather than replaced:
 * components reference `slate-*` (neutrals) and `blue-*` (primary), so the
 * ramps are CSS channel variables and `data-accent` on <html> swaps the whole
 * theme (Indigo default; Ocean, Sage — the engdaily.study palette —, Rose,
 * Sunset). Palettes live in globals.css; `src/lib/accent.ts` lists them.
 *
 * Surfaces are glass, not clay: translucent fill + backdrop blur + a 1px
 * light rim. The `clay*` class and shadow names are kept so markup keeps
 * working; what they draw is defined in globals.css.
 */
const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Neutral ramp. Channel variables, set per accent in globals.css
        // (lavender for Indigo/Rose, olive for Sage/Sunset, cool for Ocean).
        // slate-400 also flips per light/dark mode for contrast.
        slate: {
          50: 'rgb(var(--slate-50) / <alpha-value>)',
          100: 'rgb(var(--slate-100) / <alpha-value>)',
          200: 'rgb(var(--slate-200) / <alpha-value>)',
          300: 'rgb(var(--slate-300) / <alpha-value>)',
          400: 'rgb(var(--slate-400) / <alpha-value>)',
          500: 'rgb(var(--slate-500) / <alpha-value>)',
          600: 'rgb(var(--slate-600) / <alpha-value>)',
          700: 'rgb(var(--slate-700) / <alpha-value>)',
          800: 'rgb(var(--slate-800) / <alpha-value>)',
          900: 'rgb(var(--slate-900) / <alpha-value>)',
          950: 'rgb(var(--slate-950) / <alpha-value>)',
        },
        // Primary ramp — the user's accent (Settings → Theme Color), as
        // channel variables so alpha modifiers keep working. Default Indigo
        // (#4F46E5 at 600). Every accent's 600 carries white text at ≥4.5:1.
        blue: {
          50: 'rgb(var(--blue-50) / <alpha-value>)',
          100: 'rgb(var(--blue-100) / <alpha-value>)',
          200: 'rgb(var(--blue-200) / <alpha-value>)',
          300: 'rgb(var(--blue-300) / <alpha-value>)',
          400: 'rgb(var(--blue-400) / <alpha-value>)',
          500: 'rgb(var(--blue-500) / <alpha-value>)',
          600: 'rgb(var(--blue-600) / <alpha-value>)',
          700: 'rgb(var(--blue-700) / <alpha-value>)',
          800: 'rgb(var(--blue-800) / <alpha-value>)',
          900: 'rgb(var(--blue-900) / <alpha-value>)',
          950: 'rgb(var(--blue-950) / <alpha-value>)',
        },
        // Pastel accents for decorative surfaces.
        clay: {
          peach: '#FDBCB4',
          sky: '#BAE0F5',
          mint: '#A7F3D0',
          lilac: 'rgb(var(--blue-100) / <alpha-value>)',
          butter: '#FDE9A9',
          cta: '#EA580C',
        },
        apple: {
          blue: 'rgb(var(--blue-600) / <alpha-value>)',
          green: '#34D399',
          accent: 'rgb(var(--blue-400) / <alpha-value>)',
          success: '#10B981',
          warning: '#F59E0B',
          danger: '#EF4444',
          bgLight: 'rgb(var(--blue-50) / <alpha-value>)',
          cardLight: '#FFFFFF',
          textPrimary: 'rgb(var(--slate-950) / <alpha-value>)',
          textSecondary: 'rgb(var(--slate-500) / <alpha-value>)',
          bgDark: 'rgb(var(--slate-950) / <alpha-value>)',
          cardDark: 'rgb(var(--slate-800) / <alpha-value>)',
          darkBorder: 'rgb(var(--slate-700) / <alpha-value>)',
          lightBorder: 'rgb(var(--blue-200) / <alpha-value>)',
        },
      },
      // iOS-style continuous corners: generous, but softer than clay.
      borderRadius: {
        lg: '14px',
        xl: '18px',
        '2xl': '24px',
        '3xl': '32px',
        card: '28px',
        button: '22px',
        input: '20px',
        nav: '34px',
      },
      borderWidth: {
        // Glass uses a hairline rim; the old 3px clay border is gone.
        3: '1px',
        clay: '1px',
      },
      // Driven by CSS variables so dark mode can swap the rim highlight.
      // See globals.css.
      boxShadow: {
        glass: 'var(--glass-shadow)',
        'glass-lg': 'var(--glass-shadow-lg)',
        'clay-sm': 'var(--clay-sm)',
        clay: 'var(--clay)',
        'clay-lg': 'var(--clay-lg)',
        'clay-xl': 'var(--clay-xl)',
        'clay-inset': 'var(--clay-inset)',
        'clay-glow': 'var(--clay-glow)',
        // Legacy aliases kept so any stale class still lands on a clay surface.
        'apple-soft': 'var(--clay-sm)',
        'apple-card': 'var(--clay)',
        'apple-glow': 'var(--clay-glow)',
      },
      fontFamily: {
        sans: ['var(--font-body)', 'Open Sans', '-apple-system', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'Be Vietnam Pro', '-apple-system', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        glass: 'var(--glass-blur)',
      },
      transitionTimingFunction: {
        clay: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
        'clay-out': 'cubic-bezier(0.22, 1, 0.36, 1)',
        // iOS spring-ish ease used by the glass surfaces.
        glass: 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
      keyframes: {
        clayPop: {
          '0%': { transform: 'scale(0.85) translateY(10px)', opacity: '0' },
          '65%': { transform: 'scale(1.04) translateY(-2px)', opacity: '1' },
          '100%': { transform: 'scale(1) translateY(0)', opacity: '1' },
        },
        claySquish: {
          '0%, 100%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(0.96, 1.04)' },
        },
        clayFloat: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        // Vocabulary Battle feedback: a wrong answer, a closed Stake, a win.
        battleShake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-5px)' },
          '40%, 80%': { transform: 'translateX(5px)' },
        },
        battleStamp: {
          '0%': { transform: 'scale(2.2) rotate(-14deg)', opacity: '0' },
          '60%': { transform: 'scale(0.92) rotate(6deg)', opacity: '1' },
          '100%': { transform: 'scale(1) rotate(6deg)', opacity: '1' },
        },
        battleFloatUp: {
          '0%': { transform: 'translateY(6px)', opacity: '0' },
          '30%': { opacity: '1' },
          '100%': { transform: 'translateY(-18px)', opacity: '0' },
        },
        // Each piece reads its own --dx / --dy / --rot (see BattleChrome's Confetti).
        battleConfetti: {
          '0%': { transform: 'translate(-50%, -50%) rotate(0)', opacity: '1' },
          '100%': {
            transform: 'translate(calc(-50% + var(--dx)), calc(-50% + var(--dy))) rotate(var(--rot))',
            opacity: '0',
          },
        },
      },
      animation: {
        'clay-pop': 'clayPop 0.32s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'clay-squish': 'claySquish 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'clay-float': 'clayFloat 3.5s ease-in-out infinite',
        'battle-shake': 'battleShake 0.4s ease-in-out',
        'battle-stamp': 'battleStamp 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) forwards',
        'battle-float-up': 'battleFloatUp 1.1s ease-out forwards',
        'battle-confetti': 'battleConfetti 0.9s cubic-bezier(0.22, 1, 0.36, 1) forwards',
      },
    },
  },
  plugins: [],
};

export default config;
