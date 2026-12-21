import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { createResourceServerChallenge } from "@better-auth/oauth-provider";
import { isAPIError } from "better-auth/api";
import {
  requestToResourceInput,
  verifyAccessTokenRequest,
} from "better-auth/oauth2";
import { z } from "zod";
import { withAdminDb, type AdminDb } from "@lib/admin/db";
import { errorCode, errorMessage, Fields } from "@lib/admin/form";
import {
  areaKey,
  layers,
  listKnowledgeAreas,
  offeringKinds,
  readOffering,
  readRoute,
  routeTypes,
  setRouteAreas,
  routeStatuses,
  statuses,
  origins,
  structureTree,
  tiers,
  updateOffering,
  updateRoute,
  updateRoutes,
} from "@lib/admin/structure";
import { setRoutePrerequisites } from "@lib/admin/prerequisites";
import { MCP_SCOPES, mcpResource, type createAuth } from "./auth";
import type { Database } from "./env";

type Auth = ReturnType<typeof createAuth>;

const keys = <T extends object>(o: T) =>
  Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

const slug = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  .describe("Minúsculas, números y guiones.");
const direction = z.enum(["up", "down"]);
const routeRef = { route: slug.describe("Slug de la ruta.") };
const offeringRef = {
  ...routeRef,
  offering: slug.describe("Slug del curso o proyecto dentro de la ruta."),
};
const moduleRef = {
  ...offeringRef,
  module: slug.describe("Slug del módulo dentro del curso o proyecto."),
};
const lessonRef = {
  ...moduleRef,
  lesson: slug.describe("Slug de la lección dentro del módulo."),
};

const fields = (
  values: Record<string, string | string[] | null | undefined>,
) => {
  const data = new FormData();
  for (const [key, value] of Object.entries(values))
    if (Array.isArray(value)) for (const v of value) data.append(key, v);
    else if (value !== undefined && value !== null) data.set(key, value);
  return new Fields(data);
};

class NotFound extends Error {}

function failure(error: unknown) {
  try {
    return errorMessage(errorCode(error)) ?? "No se pudo guardar.";
  } catch {
    console.error("mcp: fallo inesperado", error);
    return "No se pudo guardar.";
  }
}

const ok = (data: unknown) => ({
  content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }],
});

async function run(action: (db: AdminDb) => Promise<unknown>) {
  try {
    return ok((await withAdminDb(action)) ?? { ok: true });
  } catch (error) {
    const text = error instanceof NotFound ? error.message : failure(error);
    return { isError: true, content: [{ type: "text" as const, text }] };
  }
}

async function findRoute(db: AdminDb, routeSlug: string) {
  const data = await readRoute(db, routeSlug);
  if (!data) throw new NotFound(`No existe la ruta «${routeSlug}».`);
  return data;
}

async function routeIds(db: AdminDb, slugs: string[]) {
  const ids: string[] = [];
  for (const s of slugs) ids.push((await findRoute(db, s)).route.id);
  return ids;
}

async function findOffering(
  db: AdminDb,
  routeSlug: string,
  offeringSlug: string,
) {
  const data = await readOffering(db, routeSlug, offeringSlug);
  if (!data)
    throw new NotFound(
      `No existe el curso o proyecto «${offeringSlug}» en la ruta «${routeSlug}».`,
    );
  return data;
}

async function findModule(
  db: AdminDb,
  a: { route: string; offering: string; module: string },
) {
  const data = await findOffering(db, a.route, a.offering);
  const found = data.modules.find((m) => m.slug === a.module);
  if (!found) throw new NotFound(`No existe el módulo «${a.module}».`);
  return { ...data, module: found };
}

async function findLesson(
  db: AdminDb,
  a: { route: string; offering: string; module: string; lesson: string },
) {
  const data = await findModule(db, a);
  const found = data.module.lessons.find((l) => l.slug === a.lesson);
  if (!found) throw new NotFound(`No existe la lección «${a.lesson}».`);
  return { ...data, lesson: found };
}

const offeringTarget = (data: Awaited<ReturnType<typeof findOffering>>) => ({
  id: data.offering.id,
  slug: data.offering.slug,
  routeSlug: data.route.slug,
});

function server() {
  const mcp = new McpServer(
    { name: "wandres", version: "1.0.0" },
    {
      instructions:
        "Currículum (pensum) de wandres.dev: ruta > curso o proyecto > módulo > lección. Una ruta se crea planeada; cursos, módulos y lecciones, como borrador. Todo se identifica por slug. Lee la estructura antes de crear para no duplicar.",
    },
  );
  const write = {
    readOnlyHint: false,
    destructiveHint: false,
    openWorldHint: false,
  };
  const destroy = {
    readOnlyHint: false,
    destructiveHint: true,
    openWorldHint: false,
  };

  mcp.registerTool(
    "get_structure",
    {
      title: "Leer la estructura",
      description:
        "Devuelve todas las rutas con sus cursos y proyectos, módulos y lecciones, en orden, incluidos los borradores.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    () => run((db) => structureTree(db)),
  );

  mcp.registerTool(
    "create_route",
    {
      title: "Crear una ruta",
      description: "Crea una ruta planeada (en el pensum, sin contenido todavía), al final de las de su tipo.",
      inputSchema: z.object({
        title: z.string().min(1),
        slug,
        layer: z.enum(keys(layers)),
        type: z.enum(keys(routeTypes)),
        origin: z.enum(keys(origins)),
        outcome: z.string().min(1),
        requires: z
          .array(slug)
          .optional()
          .describe("Slugs de las rutas que hay que haber hecho antes. Definen su nivel en la malla."),
        areas: z
          .array(z.object({ framework: z.string().min(1), code: z.string().min(1) }))
          .optional()
          .describe("Áreas de conocimiento que cubre, como en set_route_areas."),
      }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const { requires = [], areas = [], ...rest } = a;
        await updateRoutes(
          db,
          fields({
            ...rest,
            requires: await routeIds(db, requires),
            area: areas.map((x) => areaKey(x.framework, x.code)),
          }),
          "create",
        );
        const found = await findRoute(db, a.slug);
        return {
          ...found.route,
          level: found.level,
          requires: found.requires.map((r) => r.slug),
          areas: found.areas,
        };
      }),
  );

  mcp.registerTool(
    "update_route",
    {
      title: "Editar una ruta",
      description:
        "Cambia los campos que se pasen; los demás se conservan. El estado published la publica.",
      inputSchema: z.object({
        ...routeRef,
        title: z.string().min(1).optional(),
        slug: slug.optional(),
        layer: z.enum(keys(layers)).optional(),
        type: z.enum(keys(routeTypes)).optional(),
        status: z.enum(keys(routeStatuses)).optional(),
      }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const { route } = await findRoute(db, a.route);
        const next = {
          title: a.title ?? route.title,
          slug: a.slug ?? route.slug,
          layer: a.layer ?? route.layer,
          type: a.type ?? route.type,
          status: a.status ?? route.status,
        };
        await updateRoute(db, route, fields(next), "update");
        return (await findRoute(db, next.slug)).route;
      }),
  );

  mcp.registerTool(
    "set_route_prerequisites",
    {
      title: "Cambiar los requisitos de una ruta",
      description:
        "Reemplaza los requisitos de la ruta por los dados (slugs de otras rutas). Una lista vacía la deja en el nivel 1. Falla si cierra un ciclo.",
      inputSchema: z.object({
        ...routeRef,
        requires: z.array(slug).describe("Todas las rutas que hay que haber hecho antes."),
      }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const { route } = await findRoute(db, a.route);
        await setRoutePrerequisites(db, route.id, await routeIds(db, a.requires));
        const found = await findRoute(db, a.route);
        return {
          route: route.slug,
          level: found.level,
          requires: found.requires.map((r) => r.slug),
          requiredBy: found.requiredBy.map((r) => r.slug),
        };
      }),
  );

  mcp.registerTool(
    "list_knowledge_areas",
    {
      title: "Leer las áreas de conocimiento",
      description:
        "Devuelve los marcos de referencia (CS2023, SWEBOK) con su versión y sus áreas. El id del marco y el código del área son los que pide set_route_areas.",
      inputSchema: z.object({}),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    () => run((db) => listKnowledgeAreas(db)),
  );

  mcp.registerTool(
    "set_route_areas",
    {
      title: "Asignar áreas a una ruta",
      description:
        "Reemplaza las áreas de conocimiento de la ruta por las dadas. Una lista vacía las quita todas. Cada área debe existir en list_knowledge_areas.",
      inputSchema: z.object({
        ...routeRef,
        areas: z
          .array(
            z.object({
              framework: z
                .string()
                .min(1)
                .describe("Id del marco, p. ej. cs2023 o swebok-v4.0a."),
              code: z.string().min(1).describe("Código del área, p. ej. FPL o CON."),
            }),
          )
          .describe("Todas las áreas que la ruta cubre."),
      }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const { route } = await findRoute(db, a.route);
        const wanted = a.areas.map((x) => areaKey(x.framework, x.code));
        const known = new Set(
          (await listKnowledgeAreas(db)).flatMap((f) =>
            f.areas.map((x) => areaKey(f.id, x.code)),
          ),
        );
        const unknown = wanted.filter((k) => !known.has(k));
        if (unknown.length)
          throw new NotFound(
            `No existen estas áreas: ${unknown.join(", ")}. Míralas con list_knowledge_areas.`,
          );
        await setRouteAreas(db, route.id, wanted);
        return { route: route.slug, areas: (await findRoute(db, a.route)).areas };
      }),
  );

  mcp.registerTool(
    "move_route",
    {
      title: "Mover una ruta",
      description: "Sube o baja la ruta un puesto entre las de su mismo tipo.",
      inputSchema: z.object({ ...routeRef, direction }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const { route } = await findRoute(db, a.route);
        await updateRoutes(
          db,
          fields({ id: route.id, direction: a.direction }),
          "move",
        );
      }),
  );

  mcp.registerTool(
    "delete_route",
    {
      title: "Borrar una ruta",
      description: "Borra una ruta vacía. Falla si tiene cursos o proyectos, o si otra ruta la requiere.",
      inputSchema: z.object(routeRef),
      annotations: destroy,
    },
    (a) =>
      run(async (db) => {
        const { route } = await findRoute(db, a.route);
        await updateRoute(db, route, fields({}), "delete");
      }),
  );

  mcp.registerTool(
    "create_offering",
    {
      title: "Crear un curso o proyecto",
      description:
        "Crea un curso o proyecto como borrador, al final de la ruta. Un curso es un tramo y lleva tier (uno por tier en la ruta); el proyecto no lleva tier.",
      inputSchema: z.object({
        ...routeRef,
        kind: z.enum(keys(offeringKinds)),
        title: z.string().min(1),
        slug,
        tier: z.enum(keys(tiers)).optional(),
      }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const { route } = await findRoute(db, a.route);
        await updateRoute(
          db,
          route,
          fields({ kind: a.kind, title: a.title, slug: a.slug, tier: a.tier }),
          "create-offering",
        );
        return (await findOffering(db, a.route, a.slug)).offering;
      }),
  );

  mcp.registerTool(
    "update_offering",
    {
      title: "Editar un curso o proyecto",
      description:
        "Cambia los campos que se pasen; los demás se conservan. tier null quita el nivel.",
      inputSchema: z.object({
        ...offeringRef,
        kind: z.enum(keys(offeringKinds)).optional(),
        title: z.string().min(1).optional(),
        slug: slug.optional(),
        tier: z.enum(keys(tiers)).nullable().optional(),
        status: z.enum(keys(statuses)).optional(),
      }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const data = await findOffering(db, a.route, a.offering);
        const o = data.offering;
        const next = {
          kind: a.kind ?? o.kind,
          title: a.title ?? o.title,
          slug: a.slug ?? o.slug,
          tier: a.tier === undefined ? o.tier : a.tier,
          status: a.status ?? o.status,
        };
        await updateOffering(db, offeringTarget(data), fields(next), "update");
        return (await findOffering(db, a.route, next.slug)).offering;
      }),
  );

  mcp.registerTool(
    "move_offering",
    {
      title: "Mover un curso o proyecto",
      description:
        "Sube o baja el curso o proyecto un puesto dentro de su ruta.",
      inputSchema: z.object({ ...offeringRef, direction }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const data = await findOffering(db, a.route, a.offering);
        await updateRoute(
          db,
          data.route,
          fields({ id: data.offering.id, direction: a.direction }),
          "move-offering",
        );
      }),
  );

  mcp.registerTool(
    "delete_offering",
    {
      title: "Borrar un curso o proyecto",
      description: "Borra un curso o proyecto vacío. Falla si tiene módulos.",
      inputSchema: z.object(offeringRef),
      annotations: destroy,
    },
    (a) =>
      run(async (db) => {
        const data = await findOffering(db, a.route, a.offering);
        await updateOffering(db, offeringTarget(data), fields({}), "delete");
      }),
  );

  mcp.registerTool(
    "create_module",
    {
      title: "Crear un módulo",
      description: "Crea un módulo al final del curso o proyecto.",
      inputSchema: z.object({ ...offeringRef, title: z.string().min(1), slug }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const data = await findOffering(db, a.route, a.offering);
        await updateOffering(
          db,
          offeringTarget(data),
          fields({ title: a.title, slug: a.slug }),
          "create-module",
        );
      }),
  );

  mcp.registerTool(
    "update_module",
    {
      title: "Editar un módulo",
      description: "Cambia el título o el slug del módulo.",
      inputSchema: z.object({
        ...moduleRef,
        title: z.string().min(1).optional(),
        slug: slug.optional(),
      }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const data = await findModule(db, a);
        await updateOffering(
          db,
          offeringTarget(data),
          fields({
            id: data.module.id,
            title: a.title ?? data.module.title,
            slug: a.slug ?? data.module.slug,
          }),
          "update-module",
        );
      }),
  );

  mcp.registerTool(
    "move_module",
    {
      title: "Mover un módulo",
      description:
        "Sube o baja el módulo un puesto dentro del curso o proyecto.",
      inputSchema: z.object({ ...moduleRef, direction }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const data = await findModule(db, a);
        await updateOffering(
          db,
          offeringTarget(data),
          fields({ id: data.module.id, direction: a.direction }),
          "move-module",
        );
      }),
  );

  mcp.registerTool(
    "delete_module",
    {
      title: "Borrar un módulo",
      description: "Borra un módulo vacío. Falla si tiene lecciones.",
      inputSchema: z.object(moduleRef),
      annotations: destroy,
    },
    (a) =>
      run(async (db) => {
        const data = await findModule(db, a);
        await updateOffering(
          db,
          offeringTarget(data),
          fields({ id: data.module.id }),
          "delete-module",
        );
      }),
  );

  mcp.registerTool(
    "create_lesson",
    {
      title: "Crear una lección",
      description: "Crea una lección al final del módulo.",
      inputSchema: z.object({ ...moduleRef, title: z.string().min(1), slug }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const data = await findModule(db, a);
        await updateOffering(
          db,
          offeringTarget(data),
          fields({ module_id: data.module.id, title: a.title, slug: a.slug }),
          "create-lesson",
        );
      }),
  );

  mcp.registerTool(
    "update_lesson",
    {
      title: "Editar una lección",
      description: "Cambia el título o el slug de la lección.",
      inputSchema: z.object({
        ...lessonRef,
        title: z.string().min(1).optional(),
        slug: slug.optional(),
      }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const data = await findLesson(db, a);
        await updateOffering(
          db,
          offeringTarget(data),
          fields({
            id: data.lesson.id,
            title: a.title ?? data.lesson.title,
            slug: a.slug ?? data.lesson.slug,
          }),
          "update-lesson",
        );
      }),
  );

  mcp.registerTool(
    "move_lesson",
    {
      title: "Mover una lección",
      description: "Sube o baja la lección un puesto dentro del módulo.",
      inputSchema: z.object({ ...lessonRef, direction }),
      annotations: write,
    },
    (a) =>
      run(async (db) => {
        const data = await findLesson(db, a);
        await updateOffering(
          db,
          offeringTarget(data),
          fields({ id: data.lesson.id, direction: a.direction }),
          "move-lesson",
        );
      }),
  );

  mcp.registerTool(
    "delete_lesson",
    {
      title: "Borrar una lección",
      description: "Borra la lección del módulo.",
      inputSchema: z.object(lessonRef),
      annotations: destroy,
    },
    (a) =>
      run(async (db) => {
        const data = await findLesson(db, a);
        await updateOffering(
          db,
          offeringTarget(data),
          fields({ id: data.lesson.id }),
          "delete-lesson",
        );
      }),
  );

  return mcp;
}

const handler = createMcpHandler(() => server());

const denied = (status: number, error: string, headers?: HeadersInit) =>
  Response.json({ error }, headers ? { status, headers } : { status });

export async function mcpRequest(
  request: Request,
  auth: Auth,
  origin: string,
  db: Database,
) {
  const resource = mcpResource(origin);
  let subject: string;
  try {
    const claims = await verifyAccessTokenRequest(
      requestToResourceInput(request),
      {
        jwksFetch: () => auth.api.getJwks(),
        verifyOptions: {
          issuer: `${origin}/api/auth`,
          audience: resource,
          typ: "at+jwt",
          requiredClaims: ["azp"],
        },
        requiredScopes: [...MCP_SCOPES],
      },
    );
    if (typeof claims.sub !== "string") throw new Error("token sin sujeto");
    subject = claims.sub;
  } catch (error) {
    const challenge = createResourceServerChallenge(error, resource, {
      request,
      challengeScopes: [...MCP_SCOPES],
    });
    if (isAPIError(error))
      return Response.json(error.body, {
        status: error.statusCode,
        headers: challenge?.headers ?? {},
      });
    return denied(401, "invalid_token", challenge?.headers);
  }
  const user = await db
    .prepare('SELECT role, banned FROM "user" WHERE id = ?')
    .bind(subject)
    .first<{ role: string | null; banned: number | null }>();
  if (!user || user.role !== "admin" || user.banned)
    return denied(403, "forbidden");
  return handler.fetch(request);
}
