# muestrea a 99 Hz, con pila de llamadas, toda la maquina, 10 s
perf record -F 99 -a -g -- sleep 10
# navega el perfil interactivo, o vuélcalo a texto
perf report --stdio
