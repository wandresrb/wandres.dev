const [count, setCount] = createSignal(5);

createEffect(() => console.log("valor:", count()));

setCount(5);   // igual que antes -> NO re-ejecuta el efecto
setCount(6);   // distinto -> el efecto corre
