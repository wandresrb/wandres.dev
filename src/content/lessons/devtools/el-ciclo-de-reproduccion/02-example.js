// ---- APLICACION CON FUGAS. Pegala tal cual en una pestana en blanco ----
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

  // FUGA 1: registro global que nunca se poda
  const historialDePaneles = [];

  class PanelDeDetalle {
    constructor(id) {
      this.id = id;
      // Carga simulada: la respuesta de una API con muchos datos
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

      // FUGA 2: escucha en document que captura this y nunca se quita
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') this.cerrar();
      });

      // FUGA 3: intervalo que nunca se cancela
      this.intervalo = setInterval(() => {
        this.raiz.dataset.tick = String(Date.now());
      }, 500);

      historialDePaneles.push(this);   // la fuga 1 en accion
      abiertos++;
      estado.textContent = 'Paneles abiertos en total: ' + abiertos;
    }

    cerrar() {
      this.raiz.remove();              // sale del documento... y nada mas
    }
  }

  let siguienteId = 1;
  let actual = null;

  document.getElementById('abrir').onclick = () => {
    actual = new PanelDeDetalle(siguienteId++);
  };
  document.getElementById('cerrar').onclick = () => {
    actual?.cerrar();
    actual = null;
  };

  // Ciclo automatizado para las sesiones de memoria
  window.ciclo = async (vueltas = 10) => {
    for (let i = 0; i < vueltas; i++) {
      document.getElementById('abrir').click();
      await new Promise(r => setTimeout(r, 60));
      document.getElementById('cerrar').click();
      await new Promise(r => setTimeout(r, 60));
    }
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    console.log(vueltas, 'ciclos completados. Fuerza la recoleccion y toma la instantanea.');
  };

  window.__app = { historialDePaneles, PanelDeDetalle };
  console.log('Aplicacion lista. Ejecuta: await ciclo(10)');
})();
