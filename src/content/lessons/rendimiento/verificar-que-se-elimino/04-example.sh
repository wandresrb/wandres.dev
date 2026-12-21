cd dist/assets

# Cadenas literales de la biblioteca: sobreviven a la minificacion
grep -o 'moment/locale\|Invalid date\|__esModule' *.js | sort | uniq -c

# Un mensaje de error caracteristico del modulo que no deberia estar
grep -c 'El editor requiere un contenedor' *.js
