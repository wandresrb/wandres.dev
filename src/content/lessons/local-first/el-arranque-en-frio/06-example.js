// Al terminar cada pintado con datos confirmados
guardarInstantanea('panel', { version: ultimaVersion, filas: visibles.slice(0, 50) });

// En el arranque, antes de que el Worker exista siquiera
const foto = leerInstantanea('panel');
if (foto) pintarProvisional(foto.filas);      // sin permitir escrituras

// Cuando el Worker anuncia que esta listo
const real = await pedir('cargarPanel', {});
reconciliar(real);                             // puede contradecir a la instantanea
