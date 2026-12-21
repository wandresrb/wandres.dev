// Lectura a mano: sin red de seguridad
const files = import.meta.glob('./posts/*.md', { eager: true });
const posts = Object.values(files);
// posts[0].frontmatter es any: nadie valida title, pubDate ni tags
