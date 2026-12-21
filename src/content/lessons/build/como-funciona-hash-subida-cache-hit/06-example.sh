# turbo.json NO declara API_URL en env: queda fuera del hash
API_URL=https://prod turbo run build     # siembra la cache con la URL de prod
API_URL=https://staging turbo run build  # MISMO hash: acierto, restaura prod
