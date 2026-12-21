createEffect(
  on(a, (actual, previo, cuenta) => {
    console.log(`A pasó de ${previo} a ${actual}`);
    return (cuenta ?? 0) + 1; // acumulador: cuántas veces reaccionó
  })
);
