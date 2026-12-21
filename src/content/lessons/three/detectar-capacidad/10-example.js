const vigilante = crearVigilante({ objetivoMs: 16.7 });
const orden = ['bajo', 'medio', 'alto'];
let indiceNivel = 1;
let ultimoCambio = 0;
let vecesQueBajo = 0;

function frame() {
  vigilante.medir();

  const ahora = performance.now();
  if (ahora - ultimoCambio > 4000) {
    const v = vigilante.veredicto();

    if (v === 'bajar' && indiceNivel > 0) {
      indiceNivel--;
      vecesQueBajo++;
      aplicarNivel(orden[indiceNivel], contexto);
      vigilante.reiniciar();
      ultimoCambio = ahora;
    } else if (v === 'subir' && indiceNivel < orden.length - 1 && vecesQueBajo === 0) {
      // Solo sube si nunca ha tenido que bajar: evita el sube y baja
      indiceNivel++;
      aplicarNivel(orden[indiceNivel], contexto);
      vigilante.reiniciar();
      ultimoCambio = ahora;
    }
  }

  renderer.render(scene, camera);
}
