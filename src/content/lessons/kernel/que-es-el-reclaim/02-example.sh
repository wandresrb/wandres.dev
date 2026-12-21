grep -E 'MemTotal|MemFree|MemAvailable|Cached|Dirty' /proc/meminfo
# MemTotal:       32725132 kB
# MemFree:          412300 kB   <- casi nada libre: es lo normal
# MemAvailable:   21983764 kB   <- lo que de verdad puedes pedir
# Cached:         20114952 kB   <- page cache recuperable
# Dirty:             48820 kB   <- sucio: exige writeback antes de soltarse
