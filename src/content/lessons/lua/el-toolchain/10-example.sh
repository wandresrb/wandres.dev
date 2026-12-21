luac -p script.lua              # solo analizar: comprobacion sintactica
luac -o salida.luac script.lua  # compilar
luac -s -o salida.luac s.lua    # compilar y quitar informacion de depuracion
luac -l -l script.lua           # listado completo de instrucciones
