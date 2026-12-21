const [modo, setModo] = createSignal("a");
const [x, setX] = createSignal(1);
const [y, setY] = createSignal(2);

createEffect(() => {
  // se suscribe a modo, y ademas a x O a y segun el valor actual
  console.log(modo() === "a" ? x() : y());
});
