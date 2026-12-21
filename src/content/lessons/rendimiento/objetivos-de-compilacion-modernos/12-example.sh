# Prefijos de proveedor que ya no hace falta emitir
grep -o '\-webkit-[a-z-]*\|\-moz-[a-z-]*' dist/assets/*.css | sort | uniq -c | sort -rn | head -20

# Anidamiento nativo conservado: si no aparece '&', se expandio todo
grep -c '&' dist/assets/*.css
