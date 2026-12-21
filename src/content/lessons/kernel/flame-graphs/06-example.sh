# DWARF: pilas correctas aunque el binario no tenga frame pointers
perf record --call-graph dwarf -F 99 -g ./mi_programa

# LBR: desenrollado por hardware, sin necesidad de frame pointers
perf record --call-graph lbr -F 99 ./mi_programa
