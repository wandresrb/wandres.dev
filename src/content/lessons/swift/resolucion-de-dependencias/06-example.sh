swift package resolve            # respeta las fijaciones existentes
swift package update             # recalcula dentro de los rangos declarados
swift package update Collections # actualiza solo un paquete
swift build --disable-automatic-resolution   # falla si manifiesto y fijaciones no cuadran
swift package show-dependencies --format tree
