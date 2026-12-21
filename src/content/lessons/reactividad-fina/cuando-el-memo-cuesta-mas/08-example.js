let cuerpos = 0, aristas = 0;
// incrementar cuerpos en ejecutar(), aristas en seguir()

function medir(escenario) {
  cuerpos = 0; aristas = 0;
  escenario();
  return { cuerpos, aristas };
}

console.log('con memos:', medir(escenarioConMemos));
console.log('sin memos:', medir(escenarioSinMemos));
