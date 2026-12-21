# Con esbuild, tres configuraciones
esbuild src/main.js --bundle --minify --outfile=/tmp/a.js
esbuild src/main.js --bundle --minify-syntax --minify-whitespace --outfile=/tmp/b.js
esbuild src/main.js --bundle --minify --tree-shaking=true --outfile=/tmp/c.js
for f in /tmp/a.js /tmp/b.js /tmp/c.js; do
echo "$f  $(brotli -c "$f" | wc -c) bytes brotli"
done
