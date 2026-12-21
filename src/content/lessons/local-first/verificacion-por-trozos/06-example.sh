# Reanudar sin verificacion es reanudar sin garantia
curl -C - -O https://ejemplo.org/paquete.bin   # continua donde iba
sha256sum paquete.bin                          # veredicto al final, sin diagnostico

# Con arbol, cada rango se pide y se comprueba por separado contra la misma raiz
