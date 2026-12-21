// Solo propagar si el precio cambia mas de un centimo
const precio = senal(0, { iguales: (a, b) => Math.abs(a - b) < 0.01 });

// Comparar solo por identificador, ignorando el resto del objeto
const usuario = senal(null, { iguales: (a, b) => a?.id === b?.id });

// Nunca considerar iguales: propagar siempre, util para eventos
const pulso = senal(0, { iguales: () => false });
