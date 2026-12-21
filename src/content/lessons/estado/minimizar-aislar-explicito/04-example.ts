// Duplicar: hay que mantener sincronizado a mano. Se romperá.
const usuario = { nombre: "Ada", apellido: "Lovelace", completo: "Ada Lovelace" };
usuario.nombre = "Grace";      // "completo" ahora miente: sigue diciendo Ada

// Derivar: imposible que discrepe, porque no se almacena.
const nombreCompleto = (u: { nombre: string; apellido: string }) =>
  `${u.nombre} ${u.apellido}`;
nombreCompleto({ nombre: "Grace", apellido: "Hopper" }); // siempre coherente
