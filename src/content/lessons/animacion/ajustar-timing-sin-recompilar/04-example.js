(function panelDeMovimiento() {
  const VARIABLES = [
    ["--mov-instantaneo", 0, 400, "ms"],
    ["--mov-corta", 0, 600, "ms"],
    ["--mov-media", 0, 900, "ms"],
    ["--mov-larga", 0, 1500, "ms"],
  ];

  const raiz = document.documentElement;
  const leer = (n) => parseFloat(getComputedStyle(raiz).getPropertyValue(n)) || 0;

  const caja = document.createElement("div");
  caja.style.cssText = `
    position: fixed; inset-block-start: 12px; inset-inline-end: 12px; z-index: 2147483647;
    background: #1e1e2e; color: #cdd6f4; font: 12px ui-monospace, monospace;
    padding: 12px; border-radius: 8px; display: grid; gap: 8px; min-inline-size: 280px;
    box-shadow: 0 8px 24px rgb(0 0 0 / 0.4);
  `;

  for (const [nombre, min, max, unidad] of VARIABLES) {
    const fila = document.createElement("label");
    fila.style.cssText = "display:grid;grid-template-columns:1fr auto;gap:4px";
    const valorActual = leer(nombre);

    const titulo = document.createElement("span");
    titulo.textContent = nombre;

    const salida = document.createElement("output");
    salida.textContent = valorActual + unidad;

    const control = document.createElement("input");
    control.type = "range";
    control.min = min;
    control.max = max;
    control.step = 10;
    control.value = valorActual;
    control.style.gridColumn = "1 / -1";
    control.addEventListener("input", () => {
      raiz.style.setProperty(nombre, control.value + unidad);
      salida.textContent = control.value + unidad;
    });

    fila.append(titulo, salida, control);
    caja.append(fila);
  }

  const copiar = document.createElement("button");
  copiar.textContent = "Copiar valores";
  copiar.addEventListener("click", () => {
    const texto = VARIABLES
      .map(([n, , , u]) => `  ${n}: ${raiz.style.getPropertyValue(n) || leer(n) + u};`)
      .join("\n");
    navigator.clipboard.writeText(`:root {\n${texto}\n}`);
    copiar.textContent = "Copiado";
    setTimeout(() => (copiar.textContent = "Copiar valores"), 1200);
  });

  caja.append(copiar);
  document.body.append(caja);
})();
