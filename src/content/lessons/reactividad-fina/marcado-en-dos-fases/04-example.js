const a = senal(1);
const b = memo(() => a() + 1);      // 2
const c = memo(() => a() * 10);     // 10
efecto(() => registrar(b() + c())); // 12
