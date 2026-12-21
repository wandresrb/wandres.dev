// Control de velocidad global sobre todas las animaciones, incluidas las futuras
(() => {
  let factorActual = 1;

  const aplicar = (factor) => {
    factorActual = factor;
    for (const a of document.getAnimations()) a.updatePlaybackRate(factor);
  };

  // Interceptar las animaciones nuevas para que nazcan ya ralentizadas
  const animarOriginal = Element.prototype.animate;
  Element.prototype.animate = function (...args) {
    const a = animarOriginal.apply(this, args);
    if (factorActual !== 1) a.updatePlaybackRate(factorActual);
    return a;
  };

  window.velocidad = (factor = 0.1) => {
    aplicar(factor);
    console.log('Velocidad de animacion:', factor + 'x');
    console.log('Las animaciones nuevas tambien naceran a esta velocidad.');
  };
  window.velocidadNormal = () => { aplicar(1); console.log('Velocidad normal.'); };
  window.restaurarAnimate = () => {
    Element.prototype.animate = animarOriginal;
    console.log('Interceptor de animate retirado.');
  };

  console.log('Usa velocidad(0.1) antes de recargar o de provocar la animacion.');
})();
