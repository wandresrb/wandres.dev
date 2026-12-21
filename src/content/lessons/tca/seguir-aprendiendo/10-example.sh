# Que subiria y hasta donde, sin tocar todavia el lockfile
swift package update --dry-run

# Cada version mayor trae su guia de migracion dentro del propio repositorio
ls Sources/ComposableArchitecture/Documentation.docc/Migration*
