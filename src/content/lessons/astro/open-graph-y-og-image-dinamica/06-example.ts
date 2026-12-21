// src/pages/og/[...slug].png.ts
import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import satori from 'satori';
import { Resvg } from '@resvg/resvg-js';

export async function getStaticPaths() {
  const posts = await getCollection('blog');
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}

export const GET: APIRoute = async ({ props }) => {
  const { post } = props;
  const svg = await satori(
    {
      type: 'div',
      props: {
        children: post.data.title,
        style: {
          width: '100%', height: '100%', display: 'flex',
          padding: 80, background: '#11111b', color: '#cdd6f4',
          fontSize: 64, alignItems: 'flex-end',
        },
      },
    },
    { width: 1200, height: 630, fonts: [await cargarFuente()] },
  );
  const png = new Resvg(svg).render().asPng();
  return new Response(png, {
    headers: { 'Content-Type': 'image/png' },
  });
};
