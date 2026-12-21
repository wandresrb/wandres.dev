const a = memo(() => barato() && caro());   // arista con caro solo si barato es cierto
const b = memo(() => caro() && barato());   // arista con caro siempre
