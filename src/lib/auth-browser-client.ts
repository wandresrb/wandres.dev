import { oauthProviderClient } from "@better-auth/oauth-provider/client";
import { createAuthClient } from "better-auth/client";
import { magicLinkClient } from "better-auth/client/plugins";
import { clearAccountHint } from "./account-hint";

export const authBrowserClient = createAuthClient({
  plugins: [oauthProviderClient(), magicLinkClient()],
});

export async function signOut() {
  const result = await authBrowserClient.signOut();
  if (!result.error) {
    clearAccountHint();
    window.location.reload();
  }
  return result;
}
