// fuente primitiva: se deduplica sola
const [datos] = createResource(id, traer);   // pasar id de 2 a 2 no re-dispara

// fuente objeto: cada recomputacion es un objeto nuevo -> siempre dispara
const [busqueda] = createResource(
  () => ({ q: q(), pagina: pagina() }),       // objeto fresco en cada vuelta
  hacerBusqueda
);
