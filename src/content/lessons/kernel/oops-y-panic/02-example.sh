# convertir cualquier oops en un panic (lo estandar en servidores y en CI)
sysctl kernel.panic_on_oops=1
# reiniciar 10 segundos despues de un panic (0 = no reiniciar nunca)
sysctl kernel.panic=10
# tambien elevan a panic: un warning, o un hung task
sysctl kernel.panic_on_warn=1
