const [a, ponerA] = signal(1);
const b = computado(() => a() + 1);
const c = computado(() => a() * 2);
const d = computado(() => b.leer() + c.leer());  // depende de dos caminos desde a

ponerA(5);        // un push ingenuo recalcularia d dos veces y lo veria incoherente
d.leer();         // el modelo perezoso lo calcula UNA vez, con b y c ya frescos
