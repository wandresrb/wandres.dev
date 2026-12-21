import { readFile } from "node:fs/promises";
import { extname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Loader, LoaderContext } from "astro/loaders";
import { readStructure, type StructureRows } from "./read";

type Block = StructureRows["blocks"][number];

function paths(rows: StructureRows) {
  const routes = new Map(rows.routes.map((r) => [r.id, r.slug]));
  const offerings = new Map(
    rows.offerings.flatMap((o) => {
      const route = routes.get(o.routeId);
      return route ? [[o.id, `${route}/${o.slug}`] as const] : [];
    }),
  );
  const modules = new Map(
    rows.modules.flatMap((m) => {
      const parent = offerings.get(m.offeringId);
      return parent ? [[m.id, `${parent}/${m.slug}`] as const] : [];
    }),
  );
  const lessons = new Map(
    rows.lessons.flatMap((l) => {
      const parent = modules.get(l.moduleId);
      return parent ? [[l.id, `${parent}/${l.slug}`] as const] : [];
    }),
  );
  return { routes, offerings, modules, lessons };
}

function contentFile(context: LoaderContext, contentPath: string): string {
  const root = resolve(fileURLToPath(context.config.root), "src/content");
  const file = resolve(root, contentPath);
  if (relative(root, file).startsWith(".."))
    throw new Error(`content_path outside src/content: ${contentPath}`);
  return file;
}

async function renderBlock(context: LoaderContext, block: Block) {
  const base = {
    position: block.position,
    reveal: block.reveal,
    conceptId: block.conceptId,
    level: block.level,
  };
  if (block.kind === "prose" || block.kind === "code") {
    if (!block.contentPath)
      throw new Error(
        `lesson ${block.lessonId} block ${block.position}: ${block.kind} without content_path`,
      );
    const file = contentFile(context, block.contentPath);
    const source = await readFile(file, "utf8");
    if (block.kind === "prose") {
      const rendered = await context.renderMarkdown(source);
      return { ...base, kind: "prose" as const, html: rendered.html };
    }
    return {
      ...base,
      kind: "code" as const,
      code: source,
      lang: extname(file).slice(1),
    };
  }
  throw new Error(
    `lesson ${block.lessonId} block ${block.position}: ${block.kind} blocks have no renderer yet`,
  );
}

export function routesLoader(): Loader {
  return {
    name: "structure-routes",
    async load(context) {
      const rows = await readStructure();
      context.store.clear();
      for (const r of rows.routes) {
        const data = await context.parseData({
          id: r.slug,
          data: {
            title: r.title,
            layer: r.layer,
            type: r.type,
            position: r.position,
          },
        });
        context.store.set({ id: r.slug, data });
      }
    },
  };
}

export function offeringsLoader(): Loader {
  return {
    name: "structure-offerings",
    async load(context) {
      const rows = await readStructure();
      const ids = paths(rows);
      context.store.clear();
      for (const o of rows.offerings) {
        const id = ids.offerings.get(o.id);
        const route = ids.routes.get(o.routeId);
        if (!id || !route) continue;
        const data = await context.parseData({
          id,
          data: {
            route,
            slug: o.slug,
            kind: o.kind,
            title: o.title,
            tier: o.tier,
            position: o.position,
          },
        });
        context.store.set({ id, data });
      }
    },
  };
}

export function modulesLoader(): Loader {
  return {
    name: "structure-modules",
    async load(context) {
      const rows = await readStructure();
      const ids = paths(rows);
      context.store.clear();
      for (const m of rows.modules) {
        const id = ids.modules.get(m.id);
        const offering = ids.offerings.get(m.offeringId);
        if (!id || !offering) continue;
        const data = await context.parseData({
          id,
          data: {
            offering,
            slug: m.slug,
            title: m.title,
            position: m.position,
          },
        });
        context.store.set({ id, data });
      }
    },
  };
}

export function lessonsLoader(): Loader {
  return {
    name: "structure-lessons",
    async load(context) {
      const rows = await readStructure();
      const ids = paths(rows);
      context.store.clear();
      for (const l of rows.lessons) {
        const id = ids.lessons.get(l.id);
        const module = ids.modules.get(l.moduleId);
        if (!id || !module) continue;
        const blocks = await Promise.all(
          rows.blocks
            .filter((b) => b.lessonId === l.id)
            .map((b) => renderBlock(context, b)),
        );
        const data = await context.parseData({
          id,
          data: {
            module,
            slug: l.slug,
            title: l.title,
            position: l.position,
            blocks,
          },
        });
        context.store.set({ id, data });
      }
    },
  };
}
