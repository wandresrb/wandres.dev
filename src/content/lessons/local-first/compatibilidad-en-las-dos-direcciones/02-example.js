// Las dos direcciones, enunciadas como propiedades comprobables
const haciaAtras   = (nuevo, datoViejo) => nuevo.leer(datoViejo)  !== null;
const haciaAdelante = (viejo, datoNuevo) => viejo.leer(datoNuevo) !== null;

// Pero leer sin romperse no basta: lo que hay que garantizar es el ciclo
const sinPerdida = (viejo, datoNuevo) => {
  const leido = viejo.leer(datoNuevo);
  const reescrito = viejo.escribir(leido);
  return equivalente(datoNuevo, reescrito); // esta es la propiedad de verdad
};
