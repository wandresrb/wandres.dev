// Mal: alterna lectura y escritura, y fuerza un layout por iteracion.
function malo(elementos) {
  requestAnimationFrame(() => {
    for (const el of elementos) {
      const h = el.offsetHeight;          // lee: fuerza layout
      el.style.height = `${h * 1.1}px`;   // escribe: invalida layout
    }
  });
}

// Bien: una sola fase de lectura y una sola de escritura.
function bueno(elementos) {
  requestAnimationFrame(() => {
    const alturas = elementos.map(el => el.offsetHeight);  // todas las lecturas
    for (let i = 0; i < elementos.length; i++) {
      elementos[i].style.height = `${alturas[i] * 1.1}px`; // todas las escrituras
    }
  });
}
