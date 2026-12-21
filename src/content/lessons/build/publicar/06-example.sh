# lista el contenido exacto del tarball sin escribir nada
npm pack --dry-run

# simula la publicacion completa: scripts, reglas, tamano final
npm publish --dry-run

# inspecciona un tarball ya generado
tar -tzf acme-widget-2.1.0.tgz
