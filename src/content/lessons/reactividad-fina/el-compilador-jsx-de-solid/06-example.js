const plantilla = crearPlantilla(
  `<li class="fila"><span class="etiqueta">Nombre</span><span class="valor"></span></li>`
);

function Fila(props) {
  const raiz = plantilla();                 // clona el fragmento entero de una vez
  const valor = raiz.firstChild.nextSibling;
  efectoDeRender(() => { valor.textContent = props.nombre; });
  return raiz;
}
