# El JS que de verdad viaja al cliente, ordenado por tamano
npx astro build
du -sh dist/_astro/*.js | sort -h
