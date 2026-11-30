export default [
  {
    files: ['js/**/*.js', 'tools/**/*.mjs'],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: {
        window: 'readonly', document: 'readonly', navigator: 'readonly', localStorage: 'readonly',
        fetch: 'readonly', setTimeout: 'readonly', clearTimeout: 'readonly', AudioContext: 'readonly',
        requestAnimationFrame: 'readonly', console: 'readonly', process: 'readonly', location: 'readonly'
      }
    },
    rules: { 'no-undef': 'error', 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }], 'no-redeclare': 'error', 'no-const-assign': 'error' }
  },
  { files: ['js/pwa-files.js'], languageOptions: { sourceType: 'script', globals: { self: 'readonly' } } },
  /* Paillette 100 jours (parcours.html): the browser globals its modules use, and the classic boot check. */
  {
    files: ['js/parcours/**/*.js', 'tools/parcours/**/*.mjs'],
    languageOptions: {
      globals: {
        URL: 'readonly', URLSearchParams: 'readonly', Blob: 'readonly', FileReader: 'readonly', Option: 'readonly', CSS: 'readonly',
        history: 'readonly', innerWidth: 'readonly', innerHeight: 'readonly', matchMedia: 'readonly', addEventListener: 'readonly',
        ResizeObserver: 'readonly', confirm: 'readonly', caches: 'readonly', HTMLDialogElement: 'readonly', DOMException: 'readonly',
        TextEncoder: 'readonly', crypto: 'readonly', performance: 'readonly', setInterval: 'readonly', clearInterval: 'readonly',
        getComputedStyle: 'readonly'
      }
    }
  },
  { files: ['js/parcours/support.js', 'js/parcours/offline-files.js'], languageOptions: { sourceType: 'script', globals: { self: 'readonly' } } },
  {
    files: ['sw.js'],
    languageOptions: {
      ecmaVersion: 2022, sourceType: 'script',
      globals: { self: 'readonly', caches: 'readonly', fetch: 'readonly', Response: 'readonly', Headers: 'readonly', URL: 'readonly', importScripts: 'readonly',
        setTimeout: 'readonly', clearTimeout: 'readonly', crypto: 'readonly', Promise: 'readonly' }
    },
    rules: { 'no-undef': 'error', 'no-unused-vars': ['warn', { args: 'none', caughtErrors: 'none' }] }
  }
];
