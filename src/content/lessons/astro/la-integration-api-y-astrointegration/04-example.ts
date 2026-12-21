import type { AstroIntegration } from 'astro';

interface Opciones {
  saludo?: string;
}

export default function saludador(opciones: Opciones = {}): AstroIntegration {
  const texto = opciones.saludo ?? 'hola';
  return {
    name: 'saludador',
    hooks: {
      'astro:config:setup': ({ logger }) => logger.info(texto),
    },
  };
}
