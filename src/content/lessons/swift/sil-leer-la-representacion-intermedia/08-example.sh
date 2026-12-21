# La comparacion que cierra la discusion en treinta segundos
swiftc -O -emit-sil Figuras.swift | swift demangle > opt.sil
grep -c "witness_method" opt.sil        # despacho dinamico superviviente
grep -c "open_existential" opt.sil      # aperturas de caja
grep -c "specialized"     opt.sil       # clones generados
