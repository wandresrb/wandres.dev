const a = senal(1);
const b = derivada(() => a() + 1);
const c = derivada(() => a() + b());

a.set(10);
c();   // evalua: lee a (10), lee b -> b comprueba su version, recalcula a 11, devuelve
       // resultado 21, siempre correcto, no hay estado intermedio observable
