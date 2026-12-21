function bancoDePruebas(crear, escenario) {
  let cuerpos = 0, marcas = 0;
  const contar = (fn) => (...args) => { cuerpos++; return fn(...args); };
  const motor = crear({ alEjecutar: () => cuerpos++, alMarcar: () => marcas++ });
  escenario(motor, contar);
  return { cuerpos, marcas };
}

// Escenario 1: cadena profunda con un memo que corta
function cadenaConCorte(motor) {
  const a = motor.senal(0);
  const par = motor.memo(() => a() % 2 === 0);
  let ultimo = par;
  for (let i = 0; i < 9; i++) {
    const previo = ultimo;
    ultimo = motor.memo(() => previo() ? 'si' : 'no');
  }
  motor.efecto(() => ultimo());
  for (let i = 0; i < 100; i += 2) a.set(i);   // el booleano nunca cambia
}
