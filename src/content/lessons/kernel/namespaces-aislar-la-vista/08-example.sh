# desprende mount y uts para este shell; el host no se entera
unshare --mount --uts /bin/bash
hostname prueba          # cambia solo aqui
