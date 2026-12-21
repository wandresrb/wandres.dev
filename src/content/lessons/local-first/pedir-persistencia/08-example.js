const persistente = await asegurarPersistencia();

// Correcto: el booleano ajusta la politica, no la arquitectura
politicaDeSincronizacion.intervalo = persistente ? "relajado" : "agresivo";
avisos.mostrarRiesgoDePerdida = !persistente;

// Incorrecto: la arquitectura entera colgando de una decision ajena
// if (!persistente) throw new Error("no se puede usar la aplicacion");
