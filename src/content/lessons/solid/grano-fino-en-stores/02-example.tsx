function Panel() {
  return (
    <>
      <h1>{estado.usuario.nombre}</h1>   {/* binding suscrito a usuario.nombre */}
      <p>{estado.usuario.edad}</p>        {/* binding suscrito a usuario.edad */}
    </>
  );
}

setEstado("usuario", "edad", 37); // solo el <p> se reevalúa; el <h1> ni se toca
