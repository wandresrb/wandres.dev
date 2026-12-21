import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { loadRenderers } from 'astro:container';
import { getContainerRenderer } from '@astrojs/react';
import Contador from './Contador';

const renderers = await loadRenderers([getContainerRenderer()]);
const container = await AstroContainer.create({ renderers });

const html = await container.renderToString(Contador, {
  props: { inicial: 3 },
});
expect(html).toContain('3');
