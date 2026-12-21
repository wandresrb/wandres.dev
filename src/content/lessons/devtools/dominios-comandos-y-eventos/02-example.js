// Instrumentar el arranque de cualquier pagina antes de que ejecute nada
await cliente.enviar('Page.addScriptToEvaluateOnNewDocument', {
  source: `
    // Fijar el tiempo para hacer deterministas las pruebas
    const AHORA = new Date('2026-08-06T09:00:00Z').getTime();
    const FechaOriginal = Date;
    globalThis.Date = class extends FechaOriginal {
      constructor(...args) { return args.length ? new FechaOriginal(...args) : new FechaOriginal(AHORA); }
      static now() { return AHORA; }
    };

    // Fijar el generador aleatorio
    let semilla = 42;
    Math.random = () => { semilla = (semilla * 1103515245 + 12345) % 2147483648; return semilla / 2147483648; };

    // Registrar todos los errores desde el primer instante
    globalThis.__errores = [];
    addEventListener('error', e => globalThis.__errores.push({ tipo: 'error', mensaje: e.message, fuente: e.filename }));
    addEventListener('unhandledrejection', e => globalThis.__errores.push({ tipo: 'promesa', mensaje: String(e.reason) }));
  `
});
