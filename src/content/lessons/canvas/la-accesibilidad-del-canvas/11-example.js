const canvas = document.getElementById('editor');
const ctx = canvas.getContext('2d');
const reserva = document.getElementById('reserva');

// 1. El subarbol se genera desde el modelo, nunca a mano
function sincronizarReserva(escena) {
  reserva.textContent = '';
  escena.orden.forEach((id, i) => {
    const o = escena.porId.get(id);
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.dataset.id = id;
    b.textContent = `${o.etiqueta}, elemento ${i + 1} de ${escena.orden.length}`;
    b.setAttribute('aria-pressed', String(escena.interaccion.seleccion.has(id)));
    b.addEventListener('focus', () => { escena.interaccion.resaltado = id; redibujar(); });
    b.addEventListener('click', () => { alternarSeleccion(id); redibujar(); });
    li.appendChild(b);
    reserva.appendChild(li);
  });
}

// 2. Al dibujar cada objeto, se ancla su boton a su ruta
function dibujarObjeto(o) {
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.fillStyle = o.color;
  ctx.fill(o.ruta);
  const boton = reserva.querySelector(`button[data-id="${o.id}"]`);
  if (boton) ctx.drawFocusIfNeeded(o.ruta, boton);   // anillo de foco y aviso a la ayuda
  ctx.restore();
}
