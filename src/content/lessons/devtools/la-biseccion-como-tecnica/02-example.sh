# Biseccion automatica sobre el historial con un guion que decide
git bisect start
git bisect bad                 # la version actual falla
git bisect good v2.14.0        # esta se sabe que iba bien

# El guion devuelve 0 si va bien y 1 si falla.
# git ejecuta, decide y salta al siguiente candidato, solo.
git bisect run ./comprobar-el-bug.sh

# Al terminar:
git bisect reset
