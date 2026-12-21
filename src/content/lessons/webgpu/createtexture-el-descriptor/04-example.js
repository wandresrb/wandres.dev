// Textura de material cargada desde una imagen.
usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST

// La misma, si vas a generar mipmaps renderizando a ella.
usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
     | GPUTextureUsage.RENDER_ATTACHMENT

// Destino de copyExternalImageToTexture: exige COPY_DST y RENDER_ATTACHMENT.
usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
     | GPUTextureUsage.RENDER_ATTACHMENT

// Depth buffer que solo sirve para el test.
usage: GPUTextureUsage.RENDER_ATTACHMENT

// Render target intermedio que después se lee.
usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING

// Salida de un compute shader que luego se muestrea.
usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING
