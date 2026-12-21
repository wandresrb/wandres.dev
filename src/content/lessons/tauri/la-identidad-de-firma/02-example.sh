# qué identidades de firma hay disponibles en esta máquina
security find-identity -v -p codesigning

# con qué está firmado un artefacto ya construido
codesign -dv --verbose=4 MiApp.app
