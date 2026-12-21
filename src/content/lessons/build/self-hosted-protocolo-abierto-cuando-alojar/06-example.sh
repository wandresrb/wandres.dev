# Un servidor de cache open source apuntando a un bucket S3
docker run -p 3000:3000 \
  -e STORAGE_PROVIDER=s3 \
  -e STORAGE_PATH=turbo-cache-plataforma \
  -e TURBO_TOKEN=un-token-que-valida-tu-servidor \
  ghcr.io/ejemplo/turbo-remote-cache
