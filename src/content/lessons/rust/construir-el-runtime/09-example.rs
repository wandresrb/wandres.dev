let rt = tokio::runtime::Runtime::new().unwrap();
let _guard = rt.enter();     // instala el contexto en este hilo
// aqui dentro, funciones que exigen "estar en un runtime" ya no entran en panico;
// al soltar _guard, el contexto se retira. No conduce ningun future: eso es block_on.
