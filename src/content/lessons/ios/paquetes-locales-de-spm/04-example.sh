mkdir -p Modulos/Sources/FeaturePerfil
cd Modulos && swift package init --type library --name FeaturePerfil
# Despues: arrastrar la carpeta Modulos al navegador de proyectos de Xcode
# y anadir el producto FeaturePerfil en Frameworks and Libraries del target de la app
