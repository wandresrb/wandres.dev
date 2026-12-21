// El mismo efecto, dos suavizados. Ambos duran 400 ms exactos.
const opciones = { duration: 400, fill: 'forwards' };

caja.animate([{ translate: '0' }, { translate: '200px' }],
  { ...opciones, easing: 'ease-out' });

// Se pasa de 200px y vuelve: el progreso transformado supera 1.
caja.animate([{ translate: '0' }, { translate: '200px' }],
  { ...opciones, easing: 'cubic-bezier(.34, 1.56, .64, 1)' });
