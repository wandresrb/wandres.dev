const caro = memo(() => procesarTodo(datos()));
// el cuerpo NO ha corrido todavia

datos.set(nuevos);   // sigue sin correr, solo se marca
datos.set(otros);    // sigue sin correr
caro();              // ahora si, una sola ejecucion con el ultimo valor
