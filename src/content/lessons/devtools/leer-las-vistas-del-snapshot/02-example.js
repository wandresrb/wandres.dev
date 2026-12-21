// Crea tres patrones de retencion identificables en un snapshot
(() => {
  // 1. Una clase con nombre propio y muchas instancias: facil de filtrar
  class MarcadorDeMemoria {
    constructor(i) {
      this.indice = i;
      this.relleno = new Array(1000).fill('x' + i);
    }
  }
  window.__instancias = Array.from({ length: 500 }, (_, i) => new MarcadorDeMemoria(i));

  // 2. Un cierre que captura algo grande sin usarlo aparentemente
  function crearCierrePesado() {
    const enorme = new Array(200000).fill('dato');
    const pequeno = { id: Math.random() };
    return function usaSoloElPequeno() { return pequeno.id; };
  }
  window.__cierre = crearCierrePesado();

  // 3. Una subcadena que retiene la cadena original entera
  const textoEnorme = 'a'.repeat(2_000_000);
  window.__fragmento = textoEnorme.slice(0, 10);

  console.log('Listo. Toma un snapshot y busca:');
  console.log('  - "MarcadorDeMemoria" en el filtro de la vista de resumen');
  console.log('  - el nodo (closure) de usaSoloElPequeno y su ambito capturado');
  console.log('  - el tamano retenido de __fragmento, que deberia sorprenderte');

  window.__limpiar = () => {
    delete window.__instancias; delete window.__cierre; delete window.__fragmento;
    console.log('Referencias eliminadas. Toma otro snapshot y compara.');
  };
})();
