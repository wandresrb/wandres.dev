// Quien llama a este metodo, con que argumentos, y desde donde
function espiar(objeto, metodo) {
  const original = objeto[metodo];
  objeto[metodo] = function (...args) {
    console.groupCollapsed(`${metodo}(`, ...args, ')');
    console.trace();
    console.groupEnd();
    return original.apply(this, args);
  };
  return () => { objeto[metodo] = original; };
}

// Ejemplos que funcionan pegados tal cual
const parar1 = espiar(history, 'pushState');
const parar2 = espiar(Element.prototype, 'scrollIntoView');
const parar3 = espiar(window, 'requestAnimationFrame');
