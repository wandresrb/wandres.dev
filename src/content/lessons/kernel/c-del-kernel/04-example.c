// expresiones de sentencia, typeof, atributos... extensiones GNU muy usadas
#define min(a, b) ({ typeof(a) _a = (a); typeof(b) _b = (b); _a < _b ? _a : _b; })

// atributos de sección, alineación, likely/unlikely para el predictor de saltos
if (unlikely(error)) { /* … */ }
