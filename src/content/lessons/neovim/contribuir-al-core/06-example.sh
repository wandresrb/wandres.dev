# La comprobacion previa que evita la mitad de los rechazos
make lint                                  # estilo de C y de Lua
TEST_FILE=test/functional/api/buffer_spec.lua make functionaltest
git diff --stat HEAD~1                     # el diff deberia caber en la pantalla
git log --oneline HEAD~3..HEAD             # un cambio por commit, sin ruido
