import type { APIRoute } from "astro";
import { handleAuth } from "@api/routes/auth";

export const prerender = false;

export const ALL: APIRoute = ({ request }) => handleAuth(request);
