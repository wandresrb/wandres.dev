// src/pages/manifest.webmanifest.ts
import type { APIRoute } from 'astro';

export const GET: APIRoute = () => {
  const manifest = {
    name: 'nvim dios',
    start_url: '/',
    display: 'standalone',
    theme_color: '#11111b',
  };
  return new Response(JSON.stringify(manifest), {
    status: 200,
    headers: { 'Content-Type': 'application/manifest+json' },
  });
};
