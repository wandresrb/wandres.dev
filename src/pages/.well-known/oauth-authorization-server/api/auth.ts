import type { APIRoute } from "astro";
import { oauthProviderAuthServerMetadata } from "@better-auth/oauth-provider";
import { authInstance } from "@lib/auth-instance";
import { CORS } from "@lib/oauth-metadata";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const { instance } = await authInstance();
  return oauthProviderAuthServerMetadata(instance, { headers: CORS })(request);
};
