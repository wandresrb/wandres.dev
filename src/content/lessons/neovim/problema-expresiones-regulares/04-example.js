// tres niveles de anidamiento con el mismo delimitador
const q = `select ${tabla.map((t) => `"${t.nombre}"`).join(", ")} from x`;
