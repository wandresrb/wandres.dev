// forma simplificada de lo que emite el compilador
import {
  createComponent, render, renderComponent,
  maybeRenderHead, createAstro
} from 'astro/runtime/server/index.js';

const $$Astro = createAstro();

const $$Pagina = createComponent(async ($$result, $$props, $$slots) => {
  const $$Astro = $$result.createAstro($$Astro, $$props, $$slots);
  const usuario = await fetch('/api/yo').then((r) => r.json());
  return render`${maybeRenderHead()}<h1>Hola, ${usuario.nombre}</h1>`;
});

export default $$Pagina;
