# La misma direccion responde desde lugares distintos segun quien pregunte.
# El campo de la respuesta suele revelar el PoP que te atendio (colo).
curl -s https://cloudflare.com/cdn-cgi/trace | grep colo
# colo=MAD   -> te atendio Madrid
# colo=NRT   -> te atendio Tokio
