// mal: falla, o devuelve algo raro, en la primera ejecución
let tema = prefs.get("tema").unwrap();

// bien: la primera ejecución y una clave nueva se comportan igual que siempre
let tema = prefs.get("tema").unwrap_or(Tema::Sistema);
