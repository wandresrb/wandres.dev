nm -C prog.o                    # T definido en texto, D en datos, B en bss, U indefinido
readelf -s prog.o               # la tabla completa con tipo, vinculacion y seccion
nm --undefined-only prog.o      # exactamente lo que este objeto le exige al enlazador
