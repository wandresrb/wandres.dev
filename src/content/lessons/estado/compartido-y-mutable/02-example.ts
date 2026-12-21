const config = { tema: "oscuro", idioma: "es" };
const copia = config;      // NO es una copia: es otro nombre del mismo objeto
copia.tema = "claro";
config.tema;               // "claro": mutaste algo que creías intacto
