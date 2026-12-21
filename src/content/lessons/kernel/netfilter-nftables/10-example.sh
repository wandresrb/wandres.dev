# NAT de salida: enmascara el origen de todo lo que sale por eth0 (SNAT dinamico)
nft add table ip nat
nft add chain ip nat postrouting '{ type nat hook postrouting priority srcnat ; }'
nft add rule ip nat postrouting oifname "eth0" masquerade

# Redireccion de puerto entrante: DNAT del 80 publico a un servidor interno
nft add chain ip nat prerouting '{ type nat hook prerouting priority dstnat ; }'
nft add rule ip nat prerouting iifname "eth0" tcp dport 80 dnat to 10.0.0.5:8080
