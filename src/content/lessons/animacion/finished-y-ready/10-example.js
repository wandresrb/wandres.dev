// MAL: captura la promesa de este ciclo concreto
const espera = anim.finished;
anim.play();
await espera;               // se cumple con el ciclo anterior, no con el actual

// BIEN: lee la promesa vigente
anim.play();
await anim.finished;
