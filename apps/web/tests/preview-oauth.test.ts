import { expect, test } from "bun:test";
import type { AuthEnv } from "../src/api/auth";
import { linkPreviewClients } from "../src/api/preview-oauth";
import { sqliteD1 } from "./support/sqlite-d1";

const preview = (origin: string) => origin.replace("https://", "");
const env = {
  NATIVE_CLIENT_ID: "wandres-desktop-preview",
  BETTER_AUTH_PREVIEW_HOST_SUFFIX: "-wandres-dev.wandresrb.workers.dev",
} as AuthEnv;

async function setup() {
  const { db } = await sqliteD1([]);
  const auth = await Bun.file(
    new URL("../migrations/0001_auth.sql", import.meta.url),
  ).text();
  await db.exec(
    auth
      .split(";")
      .filter((statement) =>
        /"(oauthClient|oauthResource|oauthClientResource)"/.test(statement),
      )
      .join(";"),
  );
  const client = (id: string) =>
    db
      .prepare(
        "INSERT INTO oauthClient(id,clientId,redirectUris,scopes,createdAt,updatedAt) VALUES(?,?,'[]','[]',datetime('now'),datetime('now'))",
      )
      .bind(id, id)
      .run();
  const links = async (origin: string) =>
    (
      await db
        .prepare(
          "SELECT clientId FROM oauthClientResource WHERE resourceId=? ORDER BY clientId",
        )
        .bind(origin + "/api")
        .all<{ clientId: string }>()
    ).results.map((row) => row.clientId);
  return { db, client, links };
}

test("enlaza desktop al recurso de cada preview", async () => {
  const { db, client, links } = await setup();
  await client("wandres-desktop-preview");
  const a = "https://rama-a-wandres-dev.wandresrb.workers.dev";
  const b = "https://rama-b-wandres-dev.wandresrb.workers.dev";
  await linkPreviewClients(env, db, a);
  await linkPreviewClients(env, db, b);
  await linkPreviewClients(env, db, a);
  expect(await links(a)).toEqual(["wandres-desktop-preview"]);
  expect(await links(b)).toEqual(["wandres-desktop-preview"]);
  const resource = await db
    .prepare("SELECT allowedScopes FROM oauthResource WHERE identifier=?")
    .bind(b + "/api")
    .first<{ allowedScopes: string }>();
  expect(JSON.parse(resource!.allowedScopes)).toContain("github:token");
  expect(preview(a)).toEndWith(env.BETTER_AUTH_PREVIEW_HOST_SUFFIX!);
});

test("un cliente sembrado después se enlaza en la siguiente petición", async () => {
  const { db, client, links } = await setup();
  const origin = "https://rama-c-wandres-dev.wandresrb.workers.dev";
  await linkPreviewClients(env, db, origin);
  expect(await links(origin)).toEqual([]);
  await client("wandres-desktop-preview");
  await linkPreviewClients(env, db, origin);
  expect(await links(origin)).toEqual(["wandres-desktop-preview"]);
});

test("producción no toca los enlaces", async () => {
  const { db, client, links } = await setup();
  await client("wandres-desktop");
  await linkPreviewClients(
    { ...env, BETTER_AUTH_URL: "https://wandres.dev" },
    db,
    "https://wandres.dev",
  );
  expect(await links("https://wandres.dev")).toEqual([]);
});
