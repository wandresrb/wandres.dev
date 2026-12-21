tl.to('.b', { y: 100 }, '<1');      // un segundo despues del INICIO de la anterior
tl.to('.b', { y: 100 }, '<+=1');    // exactamente lo mismo
tl.to('.b', { y: 100 }, '<-2');     // dos segundos ANTES del inicio de la anterior
tl.to('.b', { y: 100 }, '>-0.5');   // medio segundo antes del FINAL de la anterior
