# Debe devolver no-cache y un Age bajo o inexistente.
curl -sI https://ejemplo.com/sw.js | grep -iE 'cache-control|age|etag|content-type'
