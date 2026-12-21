efecto(() => {
  const p = precio();                       // SI dependemos del precio
  const quien = untrack(() => usuario());   // leemos usuario sin depender de el
  console.log(quien, "vio el precio", p);
});
