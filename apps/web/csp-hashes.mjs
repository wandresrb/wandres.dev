import { createHash } from "node:crypto";
import { generateHydrationScript } from "@solidjs/web";
import { THEME_INIT } from "./src/ui/primitives/theme-init.mjs";
import { ACCOUNT_INIT } from "./src/ui/primitives/account-init.mjs";

function solidHydration() {
  const html = generateHydrationScript();
  const start = html.indexOf(">") + 1;
  return html.slice(start, html.indexOf("</script>", start));
}

const sha256 = (text) =>
  `sha256-${createHash("sha256").update(text).digest("base64")}`;

/** @type {`sha256-${string}`[]} */
export const inlineScriptHashes = [
  THEME_INIT,
  ACCOUNT_INIT,
  solidHydration(),
].map((text) => /** @type {`sha256-${string}`} */ (sha256(text)));
