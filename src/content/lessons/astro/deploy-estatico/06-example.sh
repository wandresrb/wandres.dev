astro build
# sincroniza dist/ con el cubo, borrando lo que ya no existe
aws s3 sync dist/ s3://mi-sitio --delete
# invalida el cache del CDN para servir la version nueva
aws cloudfront create-invalidation --paths "/*"
