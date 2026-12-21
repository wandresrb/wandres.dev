meson test -C build                          # todo, en paralelo
meson test -C build --list                   # que tests existen
meson test -C build --suite unidad           # solo una suite
meson test -C build --no-suite lento         # todo menos la lenta
meson test -C build --print-errorlogs        # imprime la salida de los que fallan
meson test -C build 'vector basico' -v       # uno concreto, con su salida
meson test -C build --repeat 100             # cien veces: caza fallos intermitentes
meson test -C build --num-processes 1        # en serie: descarta interferencia
meson test -C build --gdb 'vector basico'    # lanza el test bajo el depurador
meson test -C build -t 10                    # multiplica todos los tiempos limite
