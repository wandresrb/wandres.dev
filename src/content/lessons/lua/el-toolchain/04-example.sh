lua -v            # que interprete es
which -a lua      # cuantos hay en el PATH y en que orden
luajit -v
lua -e 'print(_VERSION, jit and jit.version or "sin jit")'
