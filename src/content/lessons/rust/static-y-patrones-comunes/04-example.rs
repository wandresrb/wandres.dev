let saludo: &'static str = "hola";   // el literal vive en el binario: 'static

static VERSION: &str = "1.0";        // un `static` también dura todo el programa
const MAX: u32 = 100;                // las const se materializan donde se usan
