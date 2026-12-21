# esbuild como transformador: transpila un archivo, sin empaquetar
esbuild app.tsx --loader=tsx > app.js

# esbuild como bundler: recorre el grafo y produce un solo artefacto
esbuild app.tsx --bundle --minify --outfile=out.js
