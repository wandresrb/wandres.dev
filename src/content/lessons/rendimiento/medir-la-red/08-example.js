const origenes = new Set(recursos.map((r) => new URL(r.url).origin));
const nuevas = recursos.filter((r) => r.conexionNueva).length;
console.log({ origenes: origenes.size, conexionesNuevas: nuevas });
