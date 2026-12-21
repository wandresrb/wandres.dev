# Tag anotado: lleva metadatos y mensaje propio
git tag -a v1.4.0 -m "Anade soporte para inyecciones de lenguaje"
git push origin v1.4.0

# Que version resolvera un gestor que pida compatibilidad con la 1
git tag --list "v1.*" --sort=-version:refname | head -1
