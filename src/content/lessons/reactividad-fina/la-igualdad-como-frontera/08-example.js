// Nodo de alta ramificacion, valor minusculo: candidato perfecto
const hayErrores = memo(() => Object.keys(errores()).length > 0);
// leido por veinte componentes; el objeto errores cambia en cada tecla,
// pero el booleano casi nunca. Object.is ya basta aqui: los booleanos
// se comparan por identidad y funciona.

// Nodo de alta ramificacion con valor de objeto: aqui si hace falta
const filtrosActivos = memo(
  () => ({ texto: consulta(), soloActivos: bandera() }),
  { iguales: (a, b) => a.texto === b.texto && a.soloActivos === b.soloActivos }
);
// sin la igualdad a medida, cada evaluacion produce un objeto nuevo
// y propaga siempre, aunque el contenido no haya cambiado
