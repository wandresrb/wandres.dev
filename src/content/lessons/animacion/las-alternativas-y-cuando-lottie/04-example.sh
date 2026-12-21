# WebM con VP9 y canal alfa, para Chromium y Firefox
ffmpeg -i origen.mov -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 0 -crf 32 -an salida.webm

# HEVC con alfa, para Safari. Requiere VideoToolbox, es decir macOS.
ffmpeg -i origen.mov -c:v hevc_videotoolbox -allow_sw 1 -alpha_quality 0.9 \
  -tag:v hvc1 -b:v 2M -an salida.mp4
