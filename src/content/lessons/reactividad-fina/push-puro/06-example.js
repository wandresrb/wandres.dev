const a = senal(1);
const b = memo(() => a() + 1);
const c = memo(() => a() * 10);
efecto(() => console.log(b() + c()));
// estado inicial: b = 2, c = 10, el efecto imprime 12
