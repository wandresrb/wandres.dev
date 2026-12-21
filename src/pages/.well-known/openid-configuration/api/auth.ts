import type { APIRoute } from "astro";
import { oauthProviderOpenIdConfigMetadata } from "@better-auth/oauth-provider";
import { authInstance } from "@lib/auth-instance";
import { CORS } from "@lib/oauth-metadata";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const { instance } = await authInstance();
  return oauthProviderOpenIdConfigMetadata(instance, { headers: CORS })(
    request,
  );
};
