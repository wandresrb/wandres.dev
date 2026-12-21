// detector-thrashing.js — cargar SOLO en desarrollo.
export function detectarThrashing({ umbral = 3, maxAvisos = 30 } = {}) {
  let escrituras = 0;
  let avisos = 0;

  function comprobar(que) {
    if (escrituras >= umbral && avisos < maxAvisos) {
      avisos++;
      console.warn(
        'Layout forzado: lectura de ' + que + ' tras ' + escrituras + ' escrituras'
      );
      console.trace();
    }
    escrituras = 0;
  }

  const lecturas = [
    [HTMLElement.prototype, ['offsetWidth', 'offsetHeight', 'offsetTop', 'offsetLeft']],
    [Element.prototype, ['clientWidth', 'clientHeight', 'scrollWidth', 'scrollHeight',
                         'scrollTop', 'scrollLeft']],
  ];

  for (const [proto, props] of lecturas) {
    for (const prop of props) {
      const desc = Object.getOwnPropertyDescriptor(proto, prop);
      if (!desc || typeof desc.get !== 'function') continue;
      const getOriginal = desc.get;
      Object.defineProperty(proto, prop, {
        configurable: true,
        enumerable: desc.enumerable,
        set: desc.set,
        get() {
          comprobar(prop);
          return getOriginal.call(this);
        },
      });
    }
  }

  const rectOriginal = Element.prototype.getBoundingClientRect;
  Element.prototype.getBoundingClientRect = function () {
    comprobar('getBoundingClientRect');
    return rectOriginal.call(this);
  };

  // Escrituras: atributos, setProperty y los accesores con nombre de style.
  const setAttrOriginal = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (...args) {
    escrituras++;
    return setAttrOriginal.apply(this, args);
  };

  const setPropOriginal = CSSStyleDeclaration.prototype.setProperty;
  CSSStyleDeclaration.prototype.setProperty = function (...args) {
    escrituras++;
    return setPropOriginal.apply(this, args);
  };

  const nombradas = ['width', 'height', 'top', 'left', 'right', 'bottom',
                     'transform', 'display', 'margin', 'padding', 'cssText'];
  for (const prop of nombradas) {
    const desc = Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype, prop);
    if (!desc || typeof desc.set !== 'function') continue;
    const setOriginal = desc.set;
    Object.defineProperty(CSSStyleDeclaration.prototype, prop, {
      configurable: true,
      enumerable: desc.enumerable,
      get: desc.get,
      set(valor) {
        escrituras++;
        return setOriginal.call(this, valor);
      },
    });
  }
}
