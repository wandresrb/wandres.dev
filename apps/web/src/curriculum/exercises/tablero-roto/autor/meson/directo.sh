set -e
mkdir -p build/meson-info
sed -e "s/#mesondefine VERSION_TABLERO/#define VERSION_TABLERO \"1.2.0\"/" \
    -e "s/#mesondefine LIMITE_TABLERO/#define LIMITE_TABLERO 25/" \
    src/version.hpp.in > build/version.hpp
ABI=-DCONTADORES_ANCHO_64
c++ -std=c++23 $ABI -Iinclude -c lib/contadores.cpp -o build/contadores.o
c++ -std=c++23 $ABI -Iinclude -Ibuild src/session.cpp build/contadores.o -o build/session
c++ -std=c++23 $ABI -Iinclude pruebas/pruebas_contadores.cpp build/contadores.o -o build/pruebas_contadores
build/pruebas_contadores
cat > build/meson-info/intro-tests.json <<'FIN'
[{"name": "contadores", "workdir": null, "timeout": 30, "suite": ["tablero:unidad"], "is_parallel": true, "protocol": "exitcode", "cmd": ["build/pruebas/pruebas_contadores"], "depends": [], "env": {}}]
FIN
