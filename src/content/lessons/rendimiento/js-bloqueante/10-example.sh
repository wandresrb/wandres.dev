# Contar scripts sincronos en el head.
curl -s https://ejemplo.com \
  | sed -n '/<head/,/<\/head>/p' \
  | grep -o '<script[^>]*>' \
  | grep -v -E 'defer|async|type="module"|type="application/json"'
