const detalle = document.querySelector('#detalle');

function seleccionar(clave) {
  const info = CATALOGO[clave];
  enfocarCamaraEn(info.objeto3d);      // la escena responde
  detalle.textContent = info.descripcion;  // el lector de pantalla anuncia
}

// Los botones del DOM y el clic en la escena llaman a lo mismo
for (const b of document.querySelectorAll('.puntos button')) {
  b.addEventListener('click', () => seleccionar(b.dataset.objeto));
}
