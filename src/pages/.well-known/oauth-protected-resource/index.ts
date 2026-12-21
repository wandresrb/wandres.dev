import type { APIRoute } from "astro";
import { authInstance } from "@lib/auth-instance";
import { protectedResourceMetadata } from "@lib/oauth-metadata";

export const prerender = false;

export const GET: APIRoute = async () => {
  const { origin } = await authInstance();
  return protectedResourceMetadata(origin);
};
