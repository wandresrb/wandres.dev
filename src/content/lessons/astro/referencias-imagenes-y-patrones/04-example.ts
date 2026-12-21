import { getEntry, getEntries } from 'astro:content';

const post = await getEntry('blog', 'mi-post');
const autor = await getEntry(post.data.author);
const etiquetas = await getEntries(post.data.tags);
