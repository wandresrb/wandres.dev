readelf -r prog.o                       # todas las reubicaciones pendientes
objdump -dr prog.o                      # desensamblado con la reubicacion anotada al lado
objdump -d prog | grep -A2 'call'       # el mismo hueco, ya relleno, en el ejecutable
