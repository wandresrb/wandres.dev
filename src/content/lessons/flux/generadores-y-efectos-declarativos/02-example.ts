// Un interprete de juguete: el generador rinde numeros, el consumidor decide que significan.
function* contar() {
  const a: number = yield 1;   // se suspende; el valor lo pone quien reanuda
  const b: number = yield a + 1;
  return a + b;
}

const gen = contar();
gen.next();        // value: 1, done: false  -> arranca y se para en el primer yield
gen.next(10);      // value: 11, done: false -> inyecta 10 como resultado de aquel yield
gen.next(100);     // value: 110, done: true -> la saga nunca supo de donde salieron
