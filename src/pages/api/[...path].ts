import type { APIRoute } from "astro";
import { handleApi } from "@api/routes/api";

export const prerender = false;

export const ALL: APIRoute = ({ request, params }) =>
  handleApi(request, params.path ?? "");
