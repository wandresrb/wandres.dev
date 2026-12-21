lua script.lua uno dos       # los argumentos llegan en la tabla arg
lua -e 'print(1 + 1)'        # evaluar y salir
lua -l inspect script.lua    # cargar un modulo antes de ejecutar
lua -i script.lua            # ejecutar y quedarse en modo interactivo
lua -                        # leer el programa desde la entrada estandar
