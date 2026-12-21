// Una plantilla para responderlas por escrito, entidad por entidad.
const clasificacion = [
  {
    entidad: "documento de nota",
    arbitro: null,              // nadie puede decidir por los dos
    frontera: "la nota",        // natural y acotada
    historiaVisible: true,      // el usuario ve versiones
    retencionExigida: false,    // no hay datos personales dentro
    decision: "Automerge",
  },
  {
    entidad: "linea de facturacion",
    arbitro: "servicio de cobros",
    frontera: null,             // habria que inventarla
    historiaVisible: false,
    retencionExigida: true,     // hay obligacion de suprimir
    decision: "base de datos con servidor autoritativo",
  },
];
