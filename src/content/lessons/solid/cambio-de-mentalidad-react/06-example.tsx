// React: el handler cambia de identidad salvo que lo memoices
const alClic = useCallback(() => setN((n) => n + 1), []);

// Solid: se declara una vez, es estable, no hay nada que memoizar
const alClic = () => setN(n() + 1);
