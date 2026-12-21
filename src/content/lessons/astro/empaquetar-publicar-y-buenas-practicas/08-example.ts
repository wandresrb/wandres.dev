'astro:config:done': ({ injectTypes }) => {
  injectTypes({
    filename: 'tipos.d.ts',
    content: `declare namespace App {
  interface Locals {
    miIntegracion: { saludo: string };
  }
}`,
  });
},
