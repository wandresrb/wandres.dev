# La comprobacion honesta tras cada extraccion
touch Modulos/Sources/FeaturePerfil/PerfilView.swift
time xcodebuild -scheme App -destination 'generic/platform=iOS' build

# Si este numero no baja, la extraccion anterior no rindio:
# revisa el grafo antes de extraer la siguiente
