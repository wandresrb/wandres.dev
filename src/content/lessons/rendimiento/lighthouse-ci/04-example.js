// lighthouserc.js
module.exports = {
  ci: {
    collect: {
      // Arranca el servidor de produccion y espera a que responda.
      startServerCommand: 'npm run preview',
      startServerReadyPattern: 'Local:',
      startServerReadyTimeout: 60000,

      // Las rutas representativas, no todas. Una por plantilla.
      url: [
        'http://localhost:4321/',
        'http://localhost:4321/catalogo/',
        'http://localhost:4321/producto/ejemplo/',
        'http://localhost:4321/blog/un-articulo/',
      ],

      // Cinco pasadas. Con tres, la mediana sigue siendo muy inestable.
      numberOfRuns: 5,

      settings: {
        preset: 'desktop',              // o se omite para el perfil movil
        onlyCategories: ['performance'],
        // Limitacion simulada: mas rapida y con mucha menos varianza.
        throttlingMethod: 'simulate',
        skipAudits: ['uses-http2'],     // ruido en un servidor local
        chromeFlags: '--no-sandbox --disable-gpu --disable-dev-shm-usage',
      },
    },

    assert: {
      // Mediana de las pasadas. Nunca el peor ni el mejor.
      aggregationMethod: 'median',
      assertions: {
        // Deterministas: pueden fallar el trabajo.
        'total-byte-weight': ['error', { maxNumericValue: 900000 }],
        'unused-javascript': ['error', { maxNumericValue: 150000 }],
        'modern-image-formats': ['error', { minScore: 1 }],
        'uses-text-compression': ['error', { minScore: 1 }],

        // Ruidosas: solo avisan, con umbrales holgados.
        'largest-contentful-paint': ['warn', { maxNumericValue: 2500 }],
        'total-blocking-time': ['warn', { maxNumericValue: 300 }],
        'cumulative-layout-shift': ['warn', { maxNumericValue: 0.1 }],

        // La puntuacion agregada no se usa como puerta. Ver mas abajo.
        'categories:performance': 'off',
      },
    },

    upload: {
      target: 'lhci',
      serverBaseUrl: process.env.LHCI_SERVER_URL,
      token: process.env.LHCI_TOKEN,
    },
  },
};
