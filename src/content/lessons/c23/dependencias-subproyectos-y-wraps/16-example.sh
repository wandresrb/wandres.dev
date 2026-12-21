meson setup build --wrap-mode=nofallback      # solo el sistema, nunca descargar
meson setup build --wrap-mode=forcefallback   # siempre subproyectos, ignorar el sistema
meson setup build --wrap-mode=nodownload      # usa lo ya descargado, sin red
meson setup build --force-fallback-for=zlib   # una sola excepcion
