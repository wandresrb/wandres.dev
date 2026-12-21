perf record -F 99 -g -p $(pgrep Servidor) -- sleep 30
perf script | swift demangle | stackcollapse-perf.pl | flamegraph.pl > perfil.svg
