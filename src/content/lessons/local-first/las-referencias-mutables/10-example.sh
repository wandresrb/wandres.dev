VIEJO=$(git rev-parse main)
NUEVO=$(git rev-parse main~1)

# Solo actualiza si el valor actual es el que yo creo que es
git update-ref refs/heads/main $NUEVO $VIEJO

# Con un valor esperado incorrecto, la operacion falla en vez de pisar
git update-ref refs/heads/main $VIEJO 0000000000000000000000000000000000000000

# Varias referencias de forma atomica o ninguna
printf 'start\nupdate refs/heads/x %s\nprepare\ncommit\n' $NUEVO | git update-ref --stdin
