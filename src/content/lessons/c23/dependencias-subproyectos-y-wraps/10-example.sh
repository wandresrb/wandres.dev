pkg-config --cflags --libs zlib          # los flags de esta biblioteca
pkg-config --print-requires libcurl      # sus dependencias declaradas
pkg-config --modversion openssl          # version instalada
PKG_CONFIG_PATH=/opt/mi_lib/lib/pkgconfig meson setup build
