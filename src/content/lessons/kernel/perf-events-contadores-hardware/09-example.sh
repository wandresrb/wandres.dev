# reparte los slots de emision en las categorias top-down
perf stat --topdown -a sleep 5
# o pide una metrica derivada concreta
perf stat -M Backend_Bound ./mi_programa
