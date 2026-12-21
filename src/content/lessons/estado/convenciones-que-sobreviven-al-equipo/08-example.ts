// la regla se aplica solo a lo exportado desde el indice del dominio
// interior libre: nombres locales, abreviaturas, variables de trabajo
const m = construirIndice(lineas)          // nadie fuera lo vera nunca

// superficie regulada: hecho de producto o verbo de intencion
export const totalDelCarrito = derivar(() => sumar(m))
