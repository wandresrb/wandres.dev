const [count, setCount] = createSignal(0);

console.log(count);    // [Function]  <- la funcion en si, casi nunca lo que quieres
console.log(count());  // 0           <- el valor, invocando el getter
