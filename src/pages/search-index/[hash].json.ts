import type { APIRoute } from "astro";
import { studySearchIndex } from "../../lib/study/search";

export const prerender = true;
export async function getStaticPaths() {
  const index = await studySearchIndex();
  return [{ params: { hash: index.hash }, props: { json: index.json } }];
}
export const GET: APIRoute = ({ props }) =>
  new Response(props.json, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
