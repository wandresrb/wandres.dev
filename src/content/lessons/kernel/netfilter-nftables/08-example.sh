# Un conjunto de puertos permitidos, y una sola regla que casa contra el
nft add set inet filtro permitidos '{ type inet_service ; }'
nft add element inet filtro permitidos '{ 22, 80, 443, 8080 }'
nft add rule inet filtro entrada tcp dport @permitidos accept
