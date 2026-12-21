// Lee y vigila todas las preferencias del usuario relevantes
(() => {
  const consultas = {
    esquemaOscuro: '(prefers-color-scheme: dark)',
    movimientoReducido: '(prefers-reduced-motion: reduce)',
    masContraste: '(prefers-contrast: more)',
    menosContraste: '(prefers-contrast: less)',
    transparenciaReducida: '(prefers-reduced-transparency: reduce)',
    coloresForzados: '(forced-colors: active)',
    gamaAmplia: '(color-gamut: p3)',
    punteroGrueso: '(pointer: coarse)',
    puedeHover: '(hover: hover)'
  };

  const estado = {};
  for (const [nombre, consulta] of Object.entries(consultas)) {
    const mq = matchMedia(consulta);
    estado[nombre] = mq.matches;
    mq.addEventListener('change', e => {
      estado[nombre] = e.matches;
      console.log('Cambio de preferencia:', nombre, '->', e.matches);
      document.documentElement.dataset[nombre] = String(e.matches);
    });
    document.documentElement.dataset[nombre] = String(mq.matches);
  }

  console.table([estado]);
  window.preferencias = estado;

  // Uso practico: una animacion que se adapta sola
  window.animarRespetando = (el, distancia = 200) => {
    const reducido = estado.movimientoReducido;
    return el.animate(
      reducido
        ? [{ opacity: 0 }, { opacity: 1 }]
        : [{ opacity: 0, transform: `translateY(${distancia}px)` }, { opacity: 1, transform: 'none' }],
      { duration: reducido ? 120 : 420, easing: 'ease-out', fill: 'both' }
    );
  };
})();
