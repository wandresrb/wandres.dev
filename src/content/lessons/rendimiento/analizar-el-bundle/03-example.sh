# esbuild: genera un metafichero y súbelo al analizador oficial
esbuild src/main.ts --bundle --minify --metafile=meta.json --outfile=dist/app.js

# webpack: genera estadisticas para el analizador
webpack --profile --json > stats.json
