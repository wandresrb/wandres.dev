import { parseHTML } from 'linkedom';

const html = await container.renderToString(Menu, {
  props: { items: ['Inicio', 'Blog'] },
});
const { document } = parseHTML(html);

const enlaces = document.querySelectorAll('nav a');
expect(enlaces.length).toBe(2);
expect(enlaces[0].getAttribute('href')).toBe('/');
expect(enlaces[1].textContent).toBe('Blog');
