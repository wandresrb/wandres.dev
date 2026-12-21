// @cf / meta / llama-3.1-8b-instruct
//  |      |         |    |     |
//  |      |         |    |     +-- afinado para seguir instrucciones
//  |      |         |    +-------- 8 mil millones de parametros
//  |      |         +------------- version de la familia
//  |      +----------------------- organizacion que lo publico
//  +------------------------------ ejecutado en la red de Cloudflare

const modelos = {
  rapido: "@cf/meta/llama-3.1-8b-instruct",
  potente: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  embeddings: "@cf/baai/bge-m3",
  audio: "@cf/openai/whisper-large-v3-turbo",
  imagen: "@cf/black-forest-labs/flux-1-schnell",
};
