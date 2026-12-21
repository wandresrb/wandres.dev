// Con dos estados: todo lo alcanzable acaba ejecutandose
const a = senal(1);
const par = memo(() => a() % 2 === 0);
const etiqueta = memo(() => par() ? 'par' : 'impar');
const clase = memo(() => `fila fila-${etiqueta()}`);
efecto(() => aplicar(clase()));

a.set(3);   // dos estados: se ejecutan los tres memos y el efecto
            // tres estados: se ejecuta solo el primer memo
