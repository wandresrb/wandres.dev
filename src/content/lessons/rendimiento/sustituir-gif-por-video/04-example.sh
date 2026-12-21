# H.264 de compatibilidad. -an elimina el audio; el filtro garantiza dimensiones pares.
ffmpeg -i original.gif \
  -movflags +faststart -pix_fmt yuv420p -an \
  -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" \
  -c:v libx264 -crf 26 -preset slow -profile:v baseline -level 3.0 \
  animacion-h264.mp4

# AV1, mas pequeño, para navegadores que lo aceptan
ffmpeg -i original.gif \
  -movflags +faststart -pix_fmt yuv420p -an \
  -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" \
  -c:v libsvtav1 -crf 32 -preset 6 \
  animacion-av1.mp4

# Poster del primer fotograma
ffmpeg -i original.gif -vframes 1 -q:v 2 poster.png
