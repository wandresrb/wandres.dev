# El mismo patron, tres sistemas: mucho inmutable, un puntero minusculo
git update-ref refs/heads/main <resumen-de-confirmacion>
docker tag  registro/app@sha256:<resumen> registro/app:produccion
nix-env --set /nix/store/<resumen>-perfil
