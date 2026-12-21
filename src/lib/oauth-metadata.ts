import { MCP_SCOPES, mcpResource } from "@api/auth";

export const CORS = { "Access-Control-Allow-Origin": "*" };

export function protectedResourceMetadata(origin: string) {
  return Response.json(
    {
      resource: mcpResource(origin),
      resource_name: "MCP de wandres.dev",
      authorization_servers: [`${origin}/api/auth`],
      scopes_supported: [...MCP_SCOPES],
      bearer_methods_supported: ["header"],
    },
    { headers: { ...CORS, "Cache-Control": "public, max-age=300" } },
  );
}
