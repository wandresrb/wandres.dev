let ultimaEpocaVista = 0;

canal.addEventListener('message', ({ data }) => {
  if (typeof data.epoca !== 'number') return;
  if (data.epoca < ultimaEpocaVista) return;    // un fantasma de un mandato anterior
  ultimaEpocaVista = data.epoca;
  procesar(data);
});

// Y en el lider, al reanudarse tras una congelacion
function revalidarLiderazgo() {
  if (miEpoca < ultimaEpocaVista) {
    desmontarTrabajoDeLider();                  // hubo relevo mientras dormiamos
    location.reload();                          // reincorporarse desde cero
  }
}
