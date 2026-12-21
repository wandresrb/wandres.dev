/* el nucleo del contrato, desde 1993 hasta hoy: crear, cargar, ejecutar */
lua_State *L = luaL_newstate();
luaL_openlibs(L);
if (luaL_dofile(L, "perfil.lua") != LUA_OK)
    fprintf(stderr, "%s\n", lua_tostring(L, -1));
lua_close(L);
