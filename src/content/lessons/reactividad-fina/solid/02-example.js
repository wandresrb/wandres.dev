const [contador, setContador] = createSignal(0);
mostrar(contador);              // paso la capacidad de leer, no la de escribir
setContador(c => c + 1);
