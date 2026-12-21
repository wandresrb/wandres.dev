# AV1 en MP4, calidad constante. crf 30 es un buen punto para web.
ffmpeg -i original.mov \
  -c:v libsvtav1 -crf 30 -preset 6 -g 120 -pix_fmt yuv420p \
  -c:a libopus -b:a 96k \
  -movflags +faststart \
  clip-av1.mp4

# H.264 de respaldo, perfil High nivel 4.0
ffmpeg -i original.mov \
  -c:v libx264 -crf 23 -preset slow -profile:v high -level 4.0 -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -movflags +faststart \
  clip-h264.mp4
