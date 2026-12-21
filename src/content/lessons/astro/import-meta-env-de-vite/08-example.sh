.env                # cargado siempre, en cualquier modo
.env.local          # cargado siempre, pero ignorado por git
.env.[mode]         # cargado solo en ese modo (development, production, staging)
.env.[mode].local   # cargado solo en ese modo, ignorado por git
