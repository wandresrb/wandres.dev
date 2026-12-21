pip install fonttools brotli

pyftsubset texto.ttf \
  --unicodes="U+0000-00FF,U+0131,U+2000-206F,U+20AC" \
  --layout-features="kern,liga,clig,calt,ccmp,mark,mkmk" \
  --flavor=woff2 \
  --output-file=texto-latin.woff2
