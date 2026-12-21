# Crea una libreria React ya cableada en el workspace
nx generate @nx/react:library ui --directory=libs/ui

# Anade un componente dentro de esa libreria
nx generate @nx/react:component boton --project=ui
