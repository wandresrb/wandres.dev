elm make src/Main.elm --optimize --output=elm.js
uglifyjs elm.js --compress 'pure_funcs=[F2,F3,F4,A2,A3,A4],pure_getters,keep_fargs=false,unsafe' \
  | uglifyjs --mangle --output elm.min.js
gzip -9 -c elm.min.js | wc -c
brotli -q 11 -c elm.min.js | wc -c
