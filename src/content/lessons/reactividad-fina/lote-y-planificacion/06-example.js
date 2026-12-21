const pagina = senal(1), desplazamiento = senal(0), seleccion = senal([]);

// Sin lote: el efecto ve tres combinaciones, dos de ellas incoherentes
function irAPagina(n) {
  pagina.set(n);
  desplazamiento.set(n * 20);
  seleccion.set([]);
}

// Con lote: una sola combinacion, la final
function irAPagina(n) {
  lote(() => {
    pagina.set(n);
    desplazamiento.set(n * 20);
    seleccion.set([]);
  });
}
