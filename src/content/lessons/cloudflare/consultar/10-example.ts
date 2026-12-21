// NUNCA: interpolar la entrada abre la puerta a la inyeccion
const entrada = "'; DROP TABLE usuarios; --";
const malo = env.DB.prepare(`SELECT * FROM usuarios WHERE email = '${entrada}'`);

// SIEMPRE: marcador y bind; la entrada viaja como dato, nunca como codigo
const bueno = env.DB.prepare('SELECT * FROM usuarios WHERE email = ?').bind(entrada);
