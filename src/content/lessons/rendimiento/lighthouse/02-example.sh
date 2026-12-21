npm install @sitespeed.io/throttle -g

# Aplicar el perfil recomendado a toda la maquina.
throttle --up 768 --down 1638 --rtt 150

# Ejecutar Lighthouse con su limitacion de red desactivada,
# conservando la de CPU, porque la red ya la aplica el sistema.
lighthouse --throttling-method=devtools \
  --throttling.requestLatencyMs=0 \
  --throttling.downloadThroughputKbps=0 \
  --throttling.uploadThroughputKbps=0 \
  https://example.com

# Quitar la limitacion cuando termine.
throttle --stop
