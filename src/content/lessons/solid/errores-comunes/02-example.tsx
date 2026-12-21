// BUG: el efecto lee y escribe `total`, se realimenta sin fin
createEffect(() => {
  setTotal(total() + item());
});
