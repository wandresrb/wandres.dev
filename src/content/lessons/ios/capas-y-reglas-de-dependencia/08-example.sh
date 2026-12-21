# Ninguna feature debe importar otra feature
if grep -rn "^import Feature" Modulos/Sources/Feature*/ ; then
  echo "Violacion de capas: una feature importa otra"
  exit 1
fi
