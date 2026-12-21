import { getCollection, getEntry } from 'astro:content';

const posts = await getCollection('blog');
const uno = await getEntry('blog', 'mi-post');
