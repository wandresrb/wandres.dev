createEffect(() => {
  // mientras corre este cuerpo, el listener global = este efecto
  console.log(a(), b()); // a() y b() registran la suscripcion al leerse
});
