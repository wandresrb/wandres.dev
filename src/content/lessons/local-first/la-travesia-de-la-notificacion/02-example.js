// Dentro del worker de datos
let pendiente = new Map();   // tabla -> conjunto de claves tocadas
let version = 0;

db.alCambiarFila((tabla, clave) => {         // se dispara por fila, dentro de la transaccion
  if (!pendiente.has(tabla)) pendiente.set(tabla, new Set());
  pendiente.get(tabla).add(clave);
});

db.alConfirmar(() => {
  version++;
  emitir(resumir(pendiente, version));       // un unico aviso por transaccion
  pendiente = new Map();
});

db.alRevertir(() => {
  pendiente = new Map();                     // nada de lo acumulado ocurrio jamas
});
