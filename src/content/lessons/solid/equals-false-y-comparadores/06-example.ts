// Un buffer que reescribes en su sitio: la referencia no cambia nunca
const [muestras, setMuestras] = createSignal(buffer, { equals: false });
llenarEnSitio(buffer); // muta el mismo Float32Array
setMuestras(buffer);   // con equals: false, notifica pese a la misma referencia
