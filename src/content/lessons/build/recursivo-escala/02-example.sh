pnpm -r run build      # build en cada paquete, en orden topologico
pnpm -r test           # atajo: los scripts conocidos no necesitan run
pnpm -r exec -- rm -rf dist   # ejecuta un binario o comando en cada uno
