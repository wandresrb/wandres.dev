const tolerancias = { mouse: 8, pen: 6, touch: 20 };
const t = (tolerancias[evento.pointerType] ?? 10) * dpr;   // recuerda: espacio del bufer
