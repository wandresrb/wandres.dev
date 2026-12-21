elm make src/Main.elm --optimize --output=dist/elm.js
HUELLA=$(sha256sum dist/elm.js | cut -c1-8)
uglifyjs dist/elm.js --compress 'pure_funcs=[F2,F3,F4,A2,A3,A4],pure_getters,keep_fargs=false,unsafe' \
  | uglifyjs --mangle --output "dist/app.$HUELLA.js"
