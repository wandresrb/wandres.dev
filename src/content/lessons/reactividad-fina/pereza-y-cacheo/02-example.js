const datos = senal([]);
let evaluaciones = 0;
const resumen = memo(() => { evaluaciones++; return calcular(datos()); });

for (let i = 0; i < 1000; i++) datos.set(generar(i));
console.log(evaluaciones);   // 0

console.log(resumen());      // se evalua ahora
console.log(evaluaciones);   // 1
