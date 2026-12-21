# Visualizador: un treemap del bundle abierto en el navegador
npx vite-bundle-visualizer

# Metafile de esbuild: el detalle de que entro y de donde
esbuild app.js --bundle --metafile=meta.json --outfile=out.js
