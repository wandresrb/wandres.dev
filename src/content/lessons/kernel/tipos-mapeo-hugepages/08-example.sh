grep -A6 'libc.so' /proc/self/smaps
# Rss:            1580 kB
# Pss:              47 kB   <- coste real: compartido dividido entre quienes comparten
# Shared_Clean:   1560 kB   <- paginas de fichero compartidas del page cache
# Private_Dirty:    20 kB   <- copias anonimas propias tras COW
# Swap:              0 kB
# KernelPageSize:    4 kB   <- seria 2048 kB si fuera una hugepage
