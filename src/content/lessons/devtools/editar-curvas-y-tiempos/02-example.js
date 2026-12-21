// Un catalogo de curvas con nombre, para dejar de escribir numeros sueltos
const CURVAS = {
  // Entradas: llegan y se asientan
  entradaSuave:    'cubic-bezier(0.16, 1, 0.3, 1)',
  entradaFirme:    'cubic-bezier(0.05, 0.7, 0.1, 1)',
  // Salidas: se van sin ceremonia
  salida:          'cubic-bezier(0.3, 0, 0.8, 0.15)',
  salidaRapida:    'cubic-bezier(0.4, 0, 1, 1)',
  // Movimiento entre posiciones visibles
  transicion:      'cubic-bezier(0.4, 0, 0.2, 1)',
  // Respuesta directa: casi lineal
  respuesta:       'cubic-bezier(0.2, 0, 0.4, 1)',
  // Rebote leve: el valor pasa de 1 y vuelve
  rebote:          'cubic-bezier(0.34, 1.56, 0.64, 1)'
};

const DURACIONES = {
  respuesta: 120,
  elemento: 240,
  transicion: 320,
  pantalla: 420
};

// Comparador ejecutable: dibuja una fila por curva para verlas juntas
(() => {
  const host = document.createElement('div');
  host.style.cssText = 'font:13px system-ui;padding:8px';
  document.body.append(host);

  const cajas = Object.entries(CURVAS).map(([nombre, curva]) => {
    const fila = document.createElement('div');
    fila.style.cssText = 'display:flex;align-items:center;gap:10px;margin:6px 0';
    const etiqueta = document.createElement('span');
    etiqueta.textContent = nombre.padEnd(14);
    etiqueta.style.cssText = 'width:120px;font-family:monospace';
    const caja = document.createElement('div');
    caja.style.cssText = 'width:22px;height:22px;background:#a6e3a1;border-radius:6px';
    fila.append(etiqueta, caja);
    host.append(fila);
    return { caja, curva };
  });

  const reproducir = () => {
    for (const { caja, curva } of cajas) {
      caja.animate(
        [{ transform: 'translateX(0)' }, { transform: 'translateX(280px)' }],
        { duration: 900, easing: curva, fill: 'both' }
      );
    }
  };

  const boton = document.createElement('button');
  boton.textContent = 'Reproducir todas';
  boton.onclick = reproducir;
  host.prepend(boton);
  reproducir();
  console.log('Abre el panel de animaciones y ralentiza para comparar las curvas.');
})();
