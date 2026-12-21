astro build
# 1. carga astro.config.mjs y resuelve integraciones y adapter
# 2. ejecuta los loaders de contenido y valida los schemas
# 3. compila cada .astro con el compilador en Rust
# 4. Rolldown empaqueta el JavaScript de las islas
# 5. renderiza cada ruta prerenderizable a HTML
# 6. escribe todo en dist y emite un resumen
