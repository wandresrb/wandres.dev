luarocks init                 # crea un arbol local y un envoltorio del interprete
luarocks install lpeg         # instala en ese arbol, sin tocar el sistema
luarocks install busted --local
luarocks list
luarocks show lpeg
