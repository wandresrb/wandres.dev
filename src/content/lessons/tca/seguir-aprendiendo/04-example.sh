# Quien introdujo esta linea y en que commit, con el mensaje completo
git log -L 40,60:Store.swift

# Cuando aparecio y cuando desaparecio una idea concreta en toda la historia
git log -S "cancellable" --oneline -- Sources/

# La documentacion oficial vive en el propio repositorio, no solo en la web
ls Sources/ComposableArchitecture/Documentation.docc/Articles
