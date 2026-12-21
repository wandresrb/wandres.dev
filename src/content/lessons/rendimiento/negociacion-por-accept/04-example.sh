# En el contexto http.
map $http_accept $sufijo {
    default        "";
    "~*image/avif" ".avif";
    "~*image/webp" ".webp";
}

# nginx antiguo puede no conocer el tipo. Declararlo no molesta.
types {
    image/avif  avif;
    image/webp  webp;
}

server {
    location /img/ {
        root /var/www;

        # Prueba foto.jpg.avif, luego foto.jpg.webp, luego foto.jpg.
        try_files $uri$sufijo $uri =404;

        add_header Vary Accept always;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
        add_header Timing-Allow-Origin "*" always;
    }
}
