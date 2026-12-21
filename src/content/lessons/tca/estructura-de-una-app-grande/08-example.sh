# Toda dependencia de una feature hacia otra feature es un fallo de arquitectura
swift package describe --type json \
  | jq -r '.targets[] | select(.name | endswith("Feature")) | .name as $f
           | .target_dependencies[]? | select(endswith("Feature")) | "\($f) -> \(.)"'
