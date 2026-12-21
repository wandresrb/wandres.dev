const [count, setCount] = createSignal(10);

setCount(20);           // valor directo -> 20
setCount(c => c + 1);   // actualizador  -> recibe 20, devuelve 21
count();                // 21
