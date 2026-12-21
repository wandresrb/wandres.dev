// tres senales extraibles del propio repositorio
// 1. superficie: exportaciones por dominio
//    rg "^export (const|function|type)" src/dominios/*/index.ts | contar por carpeta
// 2. alcance: modulos que importan cada dominio
//    rg "from \"@app/dominios/carrito\"" -l | contar
// 3. escritores: llamadas a operaciones de escritura por dominio
//    rg "carrito\\.(set|anadir|quitar|vaciar)" -l | contar
