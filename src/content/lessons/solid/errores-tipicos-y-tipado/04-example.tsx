const [count, setCount] = createSignal(0);      // Signal<number>
setCount("x");  // Error de tipos: string no es asignable a number
