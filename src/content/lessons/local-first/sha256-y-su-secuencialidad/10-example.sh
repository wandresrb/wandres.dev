# Estos dos valores no coinciden, y confundirlos es un error frecuente
sha256sum fichero.bin                       # resumen del fichero completo
split -b 1M fichero.bin trozo- && sha256sum trozo-* | sha256sum
# el segundo depende del tamano de trozo, del orden y del formato intermedio
