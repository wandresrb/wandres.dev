const a = senal(1);
const par = memo(() => a() % 2 === 0);         // false
const etiqueta = memo(() => par() ? 'par' : 'impar');   // 'impar'
efecto(() => pintar(etiqueta()));
