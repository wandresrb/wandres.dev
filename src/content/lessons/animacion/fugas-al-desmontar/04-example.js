// Incompleto: la instancia sigue viva
tl.kill();

// Completo
tl.scrollTrigger?.kill();
tl.kill();

// Mejor: que lo haga el contexto
ctx.revert();
