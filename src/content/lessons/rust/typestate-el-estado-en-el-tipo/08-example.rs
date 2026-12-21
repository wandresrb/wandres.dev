let p = Peticion::nueva().url("/a").metodo("GET").construir(); // OK -> "GET /a"
// let q = Peticion::nueva().url("/a").construir();  // ERROR: construir no existe sin metodo
