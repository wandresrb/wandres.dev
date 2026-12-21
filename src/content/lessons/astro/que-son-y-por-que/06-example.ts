import { getCollection } from 'astro:content';

const posts = await getCollection('blog');
const recientes = posts
  .filter((post) => !post.data.draft)
  .sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
  .slice(0, 5);
