# Tabla de la familia inet: cubre IPv4 e IPv6 a la vez
nft add table inet filtro

# Cadena base enganchada al hook input, con politica por defecto de descarte
nft add chain inet filtro entrada '{ type filter hook input priority 0 ; policy drop ; }'

# Reglas: primero lo ya conocido, luego lo permitido; el resto cae por la politica
nft add rule inet filtro entrada ct state established,related accept
nft add rule inet filtro entrada iif lo accept
nft add rule inet filtro entrada tcp dport 22 accept
nft add rule inet filtro entrada tcp dport 443 accept
