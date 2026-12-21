mkdir /tmp/probar && cd /tmp/probar && npm init -y >/dev/null
npm i la-biblioteca --omit=dev
du -sh node_modules
npm ls --all --depth=99 2>/dev/null | wc -l
