/**
 * Tailwind CSS runtime theme configuration for The Ramaya Films.
 */
tailwind.config = {
  theme: {
    extend: {
      colors: {
        obsidian: '#0B0B0D',
        charcoal: '#141418',
        gold: '#D4AF37',
        goldLight: '#F3E5AB',
        goldDark: '#997A15',
        ivory: '#F8F5F0'
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        display: ['"Cinzel"', 'serif'],
        sans: ['"Montserrat"', 'sans-serif']
      },
      keyframes: {
        kenburns: {
          '0%': { transform: 'scale(1.0) translate(0, 0)' },
          '50%': { transform: 'scale(1.08) translate(-1%, -1%)' },
          '100%': { transform: 'scale(1.0) translate(0, 0)' }
        }
      },
      animation: {
        kenburns: 'kenburns 24s ease-in-out infinite'
      }
    }
  }
};
