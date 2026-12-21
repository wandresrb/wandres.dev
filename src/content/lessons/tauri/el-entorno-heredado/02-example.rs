// nada por omisión, y solo lo que hace falta
let mut env = HashMap::new();
env.insert("PATH", ruta_minima_del_sistema());
env.insert("LC_ALL", "C");                    // idioma fijo. Nivel 45.3
env.insert("HOME", directorio_personal());    // muchas herramientas lo necesitan

comando.env_clear().envs(env);
