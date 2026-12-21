luarocks --lua-version=5.4 install penlight
luarocks --lua-version=5.1 install penlight    # otro arbol, otra copia

luarocks --local install luafilesystem          # arbol del usuario
luarocks path --lua-version=5.4                 # imprime LUA_PATH y LUA_CPATH
eval "$(luarocks path --lua-version=5.4)"

luarocks list
luarocks write_rockspec                         # esqueleto para publicar
luarocks make                                   # instalar desde el rockspec local
