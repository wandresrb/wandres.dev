# El HTML tal como lo recibe el escaner, sin ejecutar nada.
curl -s https://ejemplo.com | grep -o -E '(src|href|srcset)="[^"]*\.(avif|webp|jpg|png|css|js|woff2)"'
