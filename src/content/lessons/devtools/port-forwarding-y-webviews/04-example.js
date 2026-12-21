// Instrumentar el puente nativo, que no aparece en el panel de red
(() => {
  // Los puentes suelen exponerse como un objeto global inyectado por la app
  const posiblesPuentes = Object.keys(window).filter(k =>
    /bridge|native|android|webkit|flutter|reactnative|cordova/i.test(k));
  console.log('Posibles puentes nativos detectados:', posiblesPuentes);

  const envolver = (nombre) => {
    const puente = window[nombre];
    if (!puente || typeof puente !== 'object') return;
    for (const metodo of Object.keys(puente)) {
      if (typeof puente[metodo] !== 'function') continue;
      const original = puente[metodo].bind(puente);
      puente[metodo] = (...args) => {
        console.log('[puente]', nombre + '.' + metodo, args);
        const r = original(...args);
        console.log('[puente] ->', r);
        return r;
      };
    }
    console.log('Instrumentado el puente:', nombre);
  };

  posiblesPuentes.forEach(envolver);
  console.log('Interactua con la aplicacion y observa las llamadas al puente.');
})();
