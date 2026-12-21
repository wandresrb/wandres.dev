// Documento convencional: el estado es lo que hay
let doc = leer();
doc = migrar(doc);
escribir(doc);        // el estado anterior deja de existir

// Tipo convergente: el estado se deriva del historial
const historial = leerOperaciones();          // esto es el dato real
const estado = materializar(historial);       // esto es solo una vista
const migrado = migrar(estado);
escribir(migrado);                             // el historial sigue intacto

materializar(leerOperaciones()) === estado;    // vuelve a salir lo de antes
