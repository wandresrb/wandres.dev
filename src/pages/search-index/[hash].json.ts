import type { APIRoute } from "astro";
import { structureSearchIndex } from "../../lib/structure/search";

export const prerender = true;
export async function getStaticPaths() {
  const index = await structureSearchIndex();
  return [{ params: { hash: index.hash }, props: { json: index.json } }];
}
export const GET: APIRoute = ({ props }) =>
  new Response(props.json, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
