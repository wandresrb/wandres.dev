const TValue *luaH_getint (Table *t, lua_Integer key) {
  lua_Unsigned k = l_castS2U(key) - 1u;   /* desplaza el rango a 0 .. N-1 */
  if (k < t->alimit)                      /* cubre k < 1 y k > N a la vez */
    return &t->array[k];                  /* acceso directo, sin comparar claves */
  /* ... camino lento: buscar en la parte hash ... */
}
