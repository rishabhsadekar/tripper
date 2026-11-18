/**
 * Tripper Studio — Strict Design System Token Architecture
 * Single source of truth for colors, typography scale, spacing units,
 * border radii, button states, and motion curves.
 */

export const tokens = {
  colors: {
    // Atmospheric Void & Surfaces
    bg: {
      void: '#05070B',
      canvas: '#080C14',
      surface: '#0F1624',
      surfaceSubtle: '#141D2F',
      surfaceGlass: 'rgba(15, 22, 36, 0.72)',
      surfaceHighlight: 'rgba(255, 255, 255, 0.04)'
    },
    // Hairline & Structural Borders
    border: {
      hairline: 'rgba(255, 255, 255, 0.07)',
      subtle: 'rgba(255, 255, 255, 0.12)',
      active: 'rgba(56, 189, 248, 0.5)',
      focus: '#38BDF8'
    },
    // Typography Hierarchy
    text: {
      primary: '#F8FAFC',
      secondary: '#94A3B8',
      tertiary: '#64748B',
      accent: '#38BDF8',
      inverse: '#05070B'
    },
    // Atmospheric & Weather Accents
    accent: {
      sky: '#38BDF8',
      skyGlow: 'rgba(56, 189, 248, 0.25)',
      amber: '#F59E0B',
      amberGlow: 'rgba(245, 158, 11, 0.2)',
      emerald: '#10B981',
      emeraldGlow: 'rgba(16, 185, 129, 0.2)',
      rose: '#F43F5E',
      indigo: '#6366F1'
    }
  },

  typography: {
    fonts: {
      display: '"Space Grotesk", "Plus Jakarta Sans", sans-serif',
      body: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
      mono: '"JetBrains Mono", monospace'
    },
    scale: {
      hero: {
        fontSize: 'clamp(2.75rem, 5.5vw, 4.5rem)',
        lineHeight: 1.02,
        letterSpacing: '-0.045em',
        fontWeight: 700
      },
      titleLg: {
        fontSize: 'clamp(1.75rem, 3vw, 2.5rem)',
        lineHeight: 1.12,
        letterSpacing: '-0.035em',
        fontWeight: 700
      },
      titleMd: {
        fontSize: '1.5rem',
        lineHeight: 1.25,
        letterSpacing: '-0.025em',
        fontWeight: 600
      },
      titleSm: {
        fontSize: '1.15rem',
        lineHeight: 1.35,
        letterSpacing: '-0.015em',
        fontWeight: 600
      },
      bodyLg: {
        fontSize: '1rem',
        lineHeight: 1.6,
        letterSpacing: '-0.01em',
        fontWeight: 400
      },
      bodyBase: {
        fontSize: '0.875rem',
        lineHeight: 1.5,
        letterSpacing: '-0.005em',
        fontWeight: 400
      },
      bodySm: {
        fontSize: '0.75rem',
        lineHeight: 1.45,
        letterSpacing: '0em',
        fontWeight: 400
      },
      monoBadge: {
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: '0.7rem',
        lineHeight: 1,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        fontWeight: 600
      }
    }
  },

  spacing: {
    1: '4px',
    2: '8px',
    3: '12px',
    4: '16px',
    5: '20px',
    6: '24px',
    8: '32px',
    10: '40px',
    12: '48px',
    16: '64px',
    20: '80px',
    24: '96px',
    32: '128px'
  },

  radii: {
    none: '0px',
    xs: '4px',
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '24px',
    pill: '9999px'
  },

  shadows: {
    subtle: '0 1px 3px rgba(0, 0, 0, 0.4)',
    elevated: '0 12px 36px -8px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.06)',
    glowSky: '0 0 40px -10px rgba(56, 189, 248, 0.35)',
    glowAmber: '0 0 40px -10px rgba(245, 158, 11, 0.3)'
  },

  motion: {
    easeExpo: [0.16, 1, 0.3, 1], // Studio-grade luxury easing
    easeSmooth: [0.25, 0.1, 0.25, 1],
    durations: {
      instant: 0.12,
      fast: 0.22,
      base: 0.38,
      deliberate: 0.65,
      cinematic: 0.95
    }
  }
};

/**
 * Framer Motion Stagger & Entrance Presets
 */
export const motionVariants = {
  staggerContainer: {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.05
      }
    }
  },
  fadeUp: {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.65,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  },
  fadeScale: {
    hidden: { opacity: 0, scale: 0.97 },
    visible: {
      opacity: 1,
      scale: 1,
      transition: {
        duration: 0.55,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  },
  editorialReveal: {
    hidden: { opacity: 0, y: 32, filter: 'blur(4px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  }
};
