// Lo que ocurre de verdad, esquematizado
// modulo solid.js
let ListenerSolid = null;
// modulo vue.js
let activeSubVue = null;

// dentro de un memo de Solid: ListenerSolid = memo, activeSubVue = null
leerRefDeVue();   // consulta activeSubVue, ve null, no registra nada
