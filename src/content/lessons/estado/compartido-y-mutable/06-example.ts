let contador = 0;
async function incrementar() {
  const actual = contador;      // lee
  await guardarEnDisco(actual); // cede el turno: otra tarea puede intercalarse
  contador = actual + 1;        // escribe sobre un valor quiza ya obsoleto
}
await Promise.all([incrementar(), incrementar()]); // esperado 2, real a veces 1
