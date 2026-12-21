// Un cuaderno de sesion: registrar hipotesis, experimentos y resultados
(() => {
  const CLAVE = '__cuaderno_depuracion';
  const leer = () => JSON.parse(localStorage.getItem(CLAVE) || '[]');
  const escribir = (d) => localStorage.setItem(CLAVE, JSON.stringify(d));

  window.sesion = {
    sintoma(texto) {
      escribir([{ tipo: 'sintoma', texto, cuando: Date.now() }]);
      console.log('Sesion iniciada. Sintoma:', texto);
    },
    hipotesis(texto, prediccion) {
      const d = leer();
      d.push({ tipo: 'hipotesis', texto, prediccion, estado: 'abierta', cuando: Date.now() });
      escribir(d);
      console.log('H' + d.filter(x => x.tipo === 'hipotesis').length + ':', texto);
      console.log('  predice:', prediccion);
    },
    resultado(indice, confirmada, nota = '') {
      const d = leer();
      const hs = d.filter(x => x.tipo === 'hipotesis');
      if (!hs[indice - 1]) return console.warn('No existe la hipotesis', indice);
      hs[indice - 1].estado = confirmada ? 'confirmada' : 'descartada';
      hs[indice - 1].nota = nota;
      escribir(d);
      console.log('H' + indice, confirmada ? 'CONFIRMADA' : 'descartada', nota);
    },
    ver() {
      const d = leer();
      console.log('Sintoma:', d.find(x => x.tipo === 'sintoma')?.texto);
      console.table(d.filter(x => x.tipo === 'hipotesis').map((h, i) => ({
        n: i + 1, hipotesis: h.texto.slice(0, 60), predice: h.prediccion.slice(0, 40),
        estado: h.estado, nota: h.nota || ''
      })));
    },
    limpiar() { localStorage.removeItem(CLAVE); console.log('Cuaderno vaciado.'); }
  };

  console.log('Cuaderno listo: sesion.sintoma(), sesion.hipotesis(texto, prediccion),');
  console.log('sesion.resultado(n, true/false, nota), sesion.ver()');
})();
