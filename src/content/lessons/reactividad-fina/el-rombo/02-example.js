const a = senal(1);
const b = memo(() => a() + 1);      // camino corto: a -> b
const c = memo(() => b() * 2);      // camino largo: a -> b -> c
const d = memo(() => a() + c());    // se reunen aqui
