/* el anfitrion decide incluso de donde sale cada byte */
static void *mi_alloc(void *ud, void *ptr, size_t osize, size_t nsize);
lua_State *L = lua_newstate(mi_alloc, &mi_presupuesto);
