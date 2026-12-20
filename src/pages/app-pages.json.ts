import type { APIRoute } from "astro";
import { appPages } from "../lib/study/app-pages";

export const prerender = true;
export const GET: APIRoute = async () =>
  new Response(JSON.stringify(await appPages()), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
