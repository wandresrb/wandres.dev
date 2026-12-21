// Receptor: fundir todo lo que llegue antes del proximo pintado
const sucios = new Set();
let programado = false;

function marcar(tema) {
  sucios.add(tema);
  if (programado) return;
  programado = true;
  requestAnimationFrame(() => {
    programado = false;
    const lote = new Set(sucios);
    sucios.clear();
    refrescar(lote);          // una sola pasada por todos los temas afectados
  });
}
