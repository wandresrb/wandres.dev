// forma 1: el modulo es su propio limite
import.meta.hot.accept();

// forma 2: cada importador acepta al hijo como dependencia
import.meta.hot.accept("./hijo.js", (nuevoHijo) => reaplicar(nuevoHijo));
