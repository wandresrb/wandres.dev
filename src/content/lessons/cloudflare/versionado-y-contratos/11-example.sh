# 1. Sube la version nueva SIN darle trafico (queda al 0%)
wrangler versions upload

# 2. Reparte el trafico entre dos versiones por su id
wrangler versions deploy <id-estable>@90% <id-nueva>@10%

# 3. Si las metricas van bien, promueve al 100%
wrangler versions deploy <id-nueva>@100%
