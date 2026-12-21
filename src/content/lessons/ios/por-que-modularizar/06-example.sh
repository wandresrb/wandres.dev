# 1. Limpia y completa: el peor caso, se degrada al modularizar
xcodebuild -scheme App -destination 'generic/platform=iOS' clean build

# 2. Incremental tras tocar el cuerpo de una vista: el caso que debe mejorar
touch Sources/FeaturePerfil/PerfilView.swift
xcodebuild -scheme App -destination 'generic/platform=iOS' build

# 3. Incremental tras cambiar una firma publica: el caso que revela ciclos
