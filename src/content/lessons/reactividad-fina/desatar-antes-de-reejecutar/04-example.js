const rama = senal('a');
const a = senal(1), b = senal(2);
let ejecuciones = 0;

efecto(() => {
  ejecuciones++;
  console.log(rama() === 'a' ? a() : b());
});
// aristas: rama, a          ejecuciones: 1

rama.set('b');
// CON desatado    -> aristas: rama, b     ejecuciones: 2
// SIN desatado    -> aristas: rama, a, b  ejecuciones: 2

a.set(99);
// CON desatado    -> no pasa nada, no hay arista con a
// SIN desatado    -> el efecto se reejecuta, imprime b, ejecuciones: 3
