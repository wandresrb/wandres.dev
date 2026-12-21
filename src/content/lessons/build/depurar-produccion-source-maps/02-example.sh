# En el paso de release del CI, sobre la carpeta de artefactos ya construida
npx sentry-cli sourcemaps inject ./dist
npx sentry-cli sourcemaps upload --release "$VERSION" ./dist

# Y despues, ANTES de desplegar, borra los .map para que no viajen al CDN
find ./dist -name "*.map" -type f -delete
