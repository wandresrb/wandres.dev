# anotar un oops guardado, con la ruta de fuentes y la de modulos
scripts/decode_stacktrace.sh vmlinux . ./modulos < oops.txt

# y para el volcado Code: -> ensamblado con la instruccion culpable marcada
scripts/decodecode < oops.txt
