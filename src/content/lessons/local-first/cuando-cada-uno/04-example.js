const ESQUEMA = {
  colorFondo:    { politica: "lww" },      // se rehace en dos clics
  posicionRaton: { politica: "lww" },      // muestra del mundo, sin residuo
  ordenColumnas: { politica: "lww" },      // preferencia de vista, no contenido
  titulo:        { politica: "mv" },       // afirmacion de una persona
  estado:        { politica: "mv" },       // terminado contra cancelado se arbitra
  etiquetas:     { politica: "conjunto" }, // dos personas anaden, nadie sustituye
  vistas:        { politica: "contador" }, // incrementos que deben sumarse
  cuerpo:        { politica: "secuencia" },// edicion incremental sobre lo leido
};

const FUSIONES = {
  lww: fusionarLWW,
  mv: fusionarMV,
  conjunto: fusionarConjuntoOR,
  contador: fusionarContador,
  secuencia: fusionarSecuencia,
};

// El defecto es el conservador: un campo sin politica declarada no se descarta
const POR_DEFECTO = "mv";

function fusionarDocumento(a, b, esquema = ESQUEMA) {
  const salida = {};
  for (const clave of new Set([...Object.keys(a), ...Object.keys(b)])) {
    if (!(clave in a)) { salida[clave] = b[clave]; continue; }
    if (!(clave in b)) { salida[clave] = a[clave]; continue; }
    const politica = esquema[clave]?.politica ?? POR_DEFECTO;
    salida[clave] = FUSIONES[politica](a[clave], b[clave]);
  }
  return salida;
}
