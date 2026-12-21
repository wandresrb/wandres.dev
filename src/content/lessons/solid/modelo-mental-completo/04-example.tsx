// El listener actual es el mecanismo del tracking automatico
createEffect(() => {
  // mientras corre este cuerpo, ESTE efecto es el listener actual
  console.log(n());   // n queda suscrito a este efecto: arista del grafo
});                    // al terminar, deja de ser el listener
