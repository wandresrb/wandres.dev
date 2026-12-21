#!/bin/sh
set -e
mkdir -p build/meson-info
cat > build/meson-info/intro-tests.json <<'FIN'
[
  {"cmd": ["/x/build/rapida", "suma"], "env": {}, "name": "suma", "workdir": null, "timeout": 30,
   "suite": ["calc:rapida"], "is_parallel": true, "priority": 0, "protocol": "exitcode",
   "depends": ["rapida@exe"], "extra_paths": []},
  {"cmd": ["/x/build/rapida", "resta"], "env": {}, "name": "resta", "workdir": null, "timeout": 30,
   "suite": ["calc:rapida"], "is_parallel": true, "priority": 0, "protocol": "exitcode",
   "depends": ["rapida@exe"], "extra_paths": []},
  {"cmd": ["/x/build/informe"], "env": {}, "name": "informe", "workdir": null, "timeout": 30,
   "suite": ["calc:rapida"], "is_parallel": true, "priority": 0, "protocol": "tap",
   "depends": ["informe@exe"], "extra_paths": []},
  {"cmd": ["/x/build/lenta"], "env": {}, "name": "integral", "workdir": null, "timeout": 120,
   "suite": ["calc:lenta"], "is_parallel": false, "priority": 0, "protocol": "exitcode",
   "depends": ["lenta@exe"], "extra_paths": []}
]
FIN
c++ -std=c++23 -g -fsanitize=address,undefined -Isrc src/session.cpp src/calc.cpp -o build/session
c++ -std=c++23 -g -fsanitize=address,undefined pruebas/rapida.cpp src/calc.cpp -o build/rapida
c++ -std=c++23 -g -fsanitize=address,undefined pruebas/lenta.cpp src/calc.cpp -o build/lenta
c++ -std=c++23 -g -fsanitize=address,undefined pruebas/informe.cpp src/calc.cpp -o build/informe
build/rapida suma
build/rapida resta
build/lenta
rm -f compartido.txt
build/informe > /dev/null
