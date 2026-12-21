// ---- VERSION CORREGIDA ----
(() => {
  document.body.innerHTML = `
    <h1>Casos</h1>
    <button id="abrir">Abrir detalle</button>
    <button id="cerrar">Cerrar detalle</button>
    <div id="host"></div>
    <p id="estado">Paneles abiertos en total: 0</p>`;

  const host = document.getElementById('host');
  const estado = document.getElementById('estado');
  let abiertos = 0;

  // ARREGLO 1: el historial guarda referencias debiles y se poda solo.
  // Si el historial solo existe para depurar, lo correcto es no tenerlo.
  const historialDePaneles = [];
  const podarHistorial = () => {
    for (let i = historialDePaneles.length - 1; i >= 0; i--) {
      if (!historialDePaneles[i].deref()) historialDePaneles.splice(i, 1);
    }
  };

  class PanelDeDetalle {
    constructor(id) {
      this.id = id;
      this.control = new AbortController();          // punto unico de limpieza
      const { signal } = this.control;

      this.datos = Array.from({ length: 5000 }, (_, i) => ({
        fila: i, texto: 'valor de la fila ' + i + ' del panel ' + id
      }));

      this.raiz = document.createElement('div');
      this.raiz.className = 'panel';
      this.raiz.innerHTML =
        '<h2>Detalle ' + id + '</h2><ul>' +
        this.datos.slice(0, 50).map(d => '<li>' + d.texto + '</li>').join('') +
        '</ul>';
      host.append(this.raiz);

      // ARREGLO 2: el escucha se da de baja con la señal
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.cerrar();
      }, { signal });

      // ARREGLO 3: el intervalo se cancela con la misma señal
      const intervalo = setInterval(() => {
        this.raiz.dataset.tick = String(Date.now());
      }, 500);
      signal.addEventListener('abort', () => clearInterval(intervalo), { once: true });

      historialDePaneles.push(new WeakRef(this));
      podarHistorial();
      abiertos++;
      estado.textContent = 'Paneles abiertos en total: ' + abiertos;
    }

    cerrar() {
      this.control.abort();      // corta escucha e intervalo de una vez
      this.raiz.remove();
      this.raiz = null;          // suelta la referencia al arbol
      this.datos = null;         // suelta los datos grandes
    }
  }

  let siguienteId = 1;
  let actual = null;
  document.getElementById('abrir').onclick = () => { actual = new PanelDeDetalle(siguienteId++); };
  document.getElementById('cerrar').onclick = () => { actual?.cerrar(); actual = null; };

  window.ciclo = async (vueltas = 10) => {
    for (let i = 0; i < vueltas; i++) {
      document.getElementById('abrir').click();
      await new Promise(r => setTimeout(r, 60));
      document.getElementById('cerrar').click();
      await new Promise(r => setTimeout(r, 60));
    }
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    podarHistorial();
    console.log(vueltas, 'ciclos completados. Historial vivo:', historialDePaneles.length);
  };

  window.__app = { historialDePaneles, PanelDeDetalle, podarHistorial };
  console.log('Version corregida lista. Ejecuta: await ciclo(10)');
})();
