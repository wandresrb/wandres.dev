// esto es una llamada a función
const r = calcular(42);

// esto parece lo mismo y no lo es
const r = await invoke('calcular', { valor: 42 });
