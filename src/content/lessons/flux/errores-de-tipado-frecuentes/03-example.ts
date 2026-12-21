// la variante que conserva literales: util para configuracion, nefasta para estado
const config = { fase: "inactivo", reintentos: 3 } satisfies Partial<Estado>;

// config.fase queda fijada al literal inactivo, asi que esto ya no compila
// config.fase = "cargando";
