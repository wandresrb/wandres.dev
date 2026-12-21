ffmpeg -i clip.mp4 -vf "select=eq(n\,0)" -vframes 1 -q:v 2 poster.png
avifenc --min 20 --max 30 poster.png portada.avif
