# comprobarlo tu mismo, sin publicar nada:
pnpm pack                       # genera el tarball .tgz
tar -xzf acme-ui-1.0.0.tgz      # lo extraes
cat package/package.json        # y veras el rango concreto, no catalog:
