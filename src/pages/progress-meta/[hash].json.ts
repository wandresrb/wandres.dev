import type { APIRoute } from "astro";
import { progressMetaFile } from "../../lib/study/progress-meta";

export const prerender = true;
export async function getStaticPaths() {
  const file = await progressMetaFile();
  return [{ params: { hash: file.hash }, props: { json: file.json } }];
}
export const GET: APIRoute = ({ props }) =>
  new Response(props.json, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
