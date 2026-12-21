// Detiene la ejecucion cuando alguien asigna a esta propiedad
function vigilar(objeto, propiedad) {
  let valor = objeto[propiedad];
  Object.defineProperty(objeto, propiedad, {
    configurable: true,
    enumerable: true,
    get() { return valor; },
    set(nuevo) {
      console.trace(`${propiedad}:`, valor, '->', nuevo);
      debugger;                      // quita esta linea si solo quieres la traza
      valor = nuevo;
    }
  });
}

vigilar(window, 'miEstadoGlobal');
vigilar(document.body.style, 'overflow');   // quien bloquea el scroll del body
