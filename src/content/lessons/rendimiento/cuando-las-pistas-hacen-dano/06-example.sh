# Mas de una aparicion significa que ademas de la precarga hay una
# referencia real, que el escaner habria descubierto por su cuenta.
curl -s https://ejemplo.com | grep -o '/img/hero.avif' | wc -l
