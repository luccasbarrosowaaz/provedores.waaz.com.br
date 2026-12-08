const tok = (k) => `rgb(var(--${k}c) / <alpha-value>)`;
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}', './lib/**/*.js'],
  theme: {
    extend: {
      fontFamily: { sans: ['var(--font, "Plus Jakarta Sans")', 'system-ui', 'sans-serif'] },
      colors: Object.fromEntries(['p', 'a', 'bg', 'bg2', 'card', 'fg', 'mu', 'bd'].map((k) => [k, tok(k)])),
    },
  },
  plugins: [],
};
