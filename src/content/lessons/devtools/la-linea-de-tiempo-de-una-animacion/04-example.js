// Entrada escalonada con salida en orden inverso
function entradaEscalonada(elementos, { paso = 40, duracion = 320 } = {}) {
  return elementos.map((el, i) =>
    el.animate(
      [
        { opacity: 0, transform: 'translateY(12px)' },
        { opacity: 1, transform: 'none' }
      ],
      { duration: duracion, delay: i * paso, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }
    )
  );
}

function salidaEscalonada(elementos, { paso = 25, duracion = 200 } = {}) {
  const n = elementos.length;
  return elementos.map((el, i) =>
    el.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(8px)' }],
      { duration: duracion, delay: (n - 1 - i) * paso, easing: 'cubic-bezier(.4,0,1,1)', fill: 'both' }
    )
  );
}

// Ejemplo ejecutable
const contenedor = document.createElement('ul');
contenedor.style.cssText = 'list-style:none;padding:0;font:15px system-ui';
document.body.append(contenedor);
const items = ['Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto'].map(txt => {
  const li = document.createElement('li');
  li.textContent = txt;
  li.style.cssText = 'padding:8px 12px;margin:4px 0;background:#89b4fa;color:#11111b;border-radius:8px';
  contenedor.append(li);
  return li;
});

const entrada = entradaEscalonada(items);
Promise.all(entrada.map(a => a.finished))
  .then(() => new Promise(r => setTimeout(r, 800)))
  .then(() => salidaEscalonada(items));
