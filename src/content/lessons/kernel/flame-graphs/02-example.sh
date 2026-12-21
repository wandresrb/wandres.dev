# 1. muestrear a 99 Hz, toda la maquina, con pilas, durante 30 s
perf record -F 99 -a -g -- sleep 30

# 2. desplegar el perf.data binario a texto, una linea por marco
perf script > perfiles.txt

# 3. plegar cada pila a una sola linea con su cuenta al final
./stackcollapse-perf.pl perfiles.txt > perfiles.folded

# 4. dibujar el SVG interactivo
./flamegraph.pl perfiles.folded > flame.svg
