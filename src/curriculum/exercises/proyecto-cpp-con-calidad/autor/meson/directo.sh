set -e
mkdir -p build/meson-info
AVISOS="-Wall -Wextra -Wpedantic -Werror"
SAN="-g -fsanitize=address,undefined"
c++ -std=c++20 $AVISOS $SAN -Iinclude -c lib/heredado.cpp -o build/heredado.o
c++ -std=c++23 $AVISOS $SAN -Iinclude -c lib/texto.cpp -o build/texto.o
c++ -std=c++23 $AVISOS $SAN -Iinclude session.cpp build/texto.o build/heredado.o -o build/session
c++ -std=c++23 $AVISOS $SAN -Iinclude pruebas/unidades.cpp build/texto.o build/heredado.o -o build/unidades
build/unidades
cat > build/meson-info/intro-buildoptions.json <<'FIN'
[{"name": "cpp_std", "value": "c++23", "section": "compiler", "machine": "host", "choices": ["none", "c++20", "c++23"], "type": "combo", "description": "C++ language standard to use"}, {"name": "warning_level", "value": "3", "section": "core", "machine": "any", "choices": ["0", "1", "2", "3", "everything"], "type": "combo", "description": "Compiler warning level to use"}, {"name": "werror", "value": true, "section": "core", "machine": "any", "type": "boolean", "description": "Treat warnings as errors"}]
FIN
cat > build/meson-info/intro-tests.json <<'FIN'
[{"name": "unidades", "workdir": null, "timeout": 30, "suite": ["texto-util"], "is_parallel": true, "protocol": "exitcode", "cmd": ["build/unidades"], "depends": [], "env": {}}]
FIN
