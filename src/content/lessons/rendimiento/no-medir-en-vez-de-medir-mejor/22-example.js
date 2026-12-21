const fragmento = document.createDocumentFragment();
for (const dato of datos) {
  const fila = plantilla.content.cloneNode(true);
  fila.querySelector('.nombre').textContent = dato.nombre;
  fragmento.appendChild(fila);
}
lista.appendChild(fragmento); // una sola invalidacion
