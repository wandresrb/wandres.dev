import { getCollection } from 'astro:content';

// cada entrada esta tipada segun el esquema de la coleccion
const posts = await getCollection('blog');
const titulo = posts[0].data.titulo;  // string, con autocompletado
