import { getCollection } from 'astro:content';

const posts = await getCollection('blog');
// posts esta tipado: post.data.title es string, post.data.pubDate es Date
