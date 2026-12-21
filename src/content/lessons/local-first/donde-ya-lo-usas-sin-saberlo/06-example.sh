# La etiqueta es mutable; el resumen no. Solo lo segundo es reproducible.
docker pull registro/app:produccion              # puede cambiar manana
docker pull registro/app@sha256:9f86d0818...     # sera siempre lo mismo

# Averiguar a que apunta hoy la etiqueta
docker buildx imagetools inspect registro/app:produccion
