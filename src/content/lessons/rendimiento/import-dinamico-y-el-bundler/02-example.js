const mod = await import('./formato.js');
mod.formatearMoneda(12.5);          // exportacion nombrada
mod.default;                        // exportacion por defecto, si existe
const { formatearMoneda } = await import('./formato.js');   // desestructurado
