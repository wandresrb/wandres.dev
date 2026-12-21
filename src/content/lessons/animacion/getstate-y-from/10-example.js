// Todos fuera del flujo
Flip.from(estado, { absolute: true, duration: 0.5 });

// Solo las tarjetas; el contenedor se queda en el flujo sosteniendo la altura
Flip.from(estado, { absolute: ".tarjeta", duration: 0.5 });
