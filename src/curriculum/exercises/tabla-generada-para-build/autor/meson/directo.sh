set -e
mkdir -p build/meson-info
c++ -std=c++23 -o build/generador generador/genera_tabla.cpp
build/generador 256 build/tabla_crc.hpp
c++ -std=c++23 -Ibuild -I. -o build/session session.cpp
cat > build/meson-info/intro-tests.json <<'FIN'
[{"name": "crc-conocido", "workdir": null, "timeout": 30, "suite": ["tabla-crc"], "is_parallel": true, "protocol": "exitcode", "cmd": ["build/session", "--prueba"], "depends": [], "env": {}}]
FIN
