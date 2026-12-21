NODE_DEBUG=module node app.js                 # traza cada intento de resolucion
node -e "console.log(require.resolve('zod'))"  # ruta final en CommonJS
node -e "console.log(require.resolve.paths('zod'))"  # las carpetas candidatas del ascenso
node --input-type=module -e "console.log(import.meta.resolve('zod'))"  # URL final en ESM
