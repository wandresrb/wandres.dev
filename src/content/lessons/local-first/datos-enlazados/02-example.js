// El repertorio del modelo, con el enlace como un tipo mas
const nodo = {
  titulo: "informe",          // cadena
  paginas: 128,               // entero
  revisado: true,             // booleano
  firma: bytesDe("..."),      // bytes opacos
  secciones: [                // lista
    { enlace: "id-de-la-seccion-uno" },   // ENLACE, no una cadena cualquiera
    { enlace: "id-de-la-seccion-dos" },
  ],
  anterior: { enlace: "id-de-la-version-previa" },
};
