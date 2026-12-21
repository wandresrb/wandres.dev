// 1) Tiempo de COMPILACION: TypeScript. Se BORRA al compilar, no existe en runtime.
type Config = Readonly<{ host: string; port: number }>;
const c = { host: "local", port: 80 } as const;

// 2) Tiempo de EJECUCION: real, pero SUPERFICIAL.
const cong = Object.freeze({ a: 1, anidado: { b: 2 } });
cong.anidado.b = 9;   // NO lanza fuera de strict mode: 'anidado' no esta congelado

// 3) Semantica de VALOR: Records o Composites -> profunda MAS igualdad por contenido.
