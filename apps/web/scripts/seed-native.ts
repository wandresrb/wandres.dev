import { desktopScopes, resourceScopes } from "./oauth-scopes";
const baseUrl = process.env.BETTER_AUTH_URL ?? "http://localhost:4321";
const client = process.env.NATIVE_CLIENT_ID ?? "wandres-desktop-dev";
const quote = (v: string) => "'" + v.replaceAll("'", "''") + "'";
const scopes = JSON.stringify(desktopScopes);
const resource = baseUrl + "/api";
const allScopes = resourceScopes;
const sql = `INSERT INTO oauthClient(id,clientId,name,redirectUris,tokenEndpointAuthMethod,applicationType,grantTypes,responseTypes,requirePKCE,skipConsent,disabled,scopes,createdAt,updatedAt)
VALUES(${quote(client)},${quote(client)},'wandres Desktop','["http://127.0.0.1/oauth/callback"]','none','native','["authorization_code","refresh_token"]','["code"]',1,1,0,${quote(scopes)},datetime('now'),datetime('now'))
ON CONFLICT(clientId) DO UPDATE SET scopes=excluded.scopes,redirectUris=excluded.redirectUris,requirePKCE=excluded.requirePKCE,updatedAt=datetime('now');
INSERT INTO oauthResource(id,identifier,name,allowedScopes,accessTokenTtl,disabled,createdAt,updatedAt,policyVersion)
VALUES(${quote(client + "-api")},${quote(resource)},'wandres progress',${quote(JSON.stringify(allScopes))},900,0,datetime('now'),datetime('now'),1)
ON CONFLICT(identifier) DO UPDATE SET allowedScopes=excluded.allowedScopes,updatedAt=datetime('now');
INSERT INTO oauthClientResource(id,clientId,resourceId,createdAt)
VALUES(${quote(client + "-resource")},${quote(client)},${quote(resource)},datetime('now')) ON CONFLICT(id) DO NOTHING;
`;
process.stdout.write(sql);
