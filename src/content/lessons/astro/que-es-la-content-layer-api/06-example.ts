import { getEntry, render } from 'astro:content';

const entrada = await getEntry('blog', 'mi-post');
const { Content } = await render(entrada); // antes: entrada.render()
