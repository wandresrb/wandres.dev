// Escenario 2: todos los nodos cambian siempre y todo se lee siempre
function todoCambia(motor) {
  const a = motor.senal(0);
  const memos = [];
  let previo = a;
  for (let i = 0; i < 10; i++) {
    const p = previo;
    previo = motor.memo(() => p() + 1);
    memos.push(previo);
  }
  motor.efecto(() => previo());
  for (let i = 0; i < 100; i++) a.set(i);
}
