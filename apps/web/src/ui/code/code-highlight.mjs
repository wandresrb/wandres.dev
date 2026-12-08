// @ts-check
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { gunzipSync, gzipSync } from "node:zlib";
import { codeToHast, getSingletonHighlighter } from "shiki";
import { cargoGrammar } from "./cargo-grammar.mjs";
import { codeTheme, codeTransformers } from "./shiki.mjs";

const EXCLUDED = new Set(["math"]);

const GRAMMAR = /** @type {Record<string, string>} */ ({
  gitignore: "shellscript",
});

const pseudo = {
  name: "pseudo",
  scopeName: "source.pseudo",
  patterns: [
    { match: "#.*$", name: "comment.line" },
    { match: '"[^"]*"', name: "string.quoted.double" },
    {
      match:
        "(?<![\\p{L}_])(función|si no|si|mientras|para cada|para|desde|hasta|bajando|en|devolver|y|o|no|repetir)(?![\\p{L}_])",
      name: "keyword.control",
    },
    {
      match: "(?<![\\p{L}_])(nada|verdadero|falso)(?![\\p{L}_])",
      name: "constant.language",
    },
    { match: "(?<![\\p{L}_\\d.])\\d+([.,]\\d+)?", name: "constant.numeric" },
    { match: "[\\p{L}_][\\p{L}\\d_]*(?=\\()", name: "entity.name.function" },
    { match: "←|≠|≤|≥|×|÷|−|\\+|<|>|=", name: "keyword.operator" },
  ],
};

const CACHE_DIR = new URL("../../../node_modules/.astro/", import.meta.url);
const salt = createHash("sha256")
  .update(createRequire(import.meta.url)("shiki/package.json").version)
  .update(readFileSync(new URL("./shiki.mjs", import.meta.url)))
  .update(readFileSync(new URL("./code-highlight.mjs", import.meta.url)))
  .update(readFileSync(new URL("./cargo-grammar.mjs", import.meta.url)))
  .digest("hex")
  .slice(0, 16);
const CACHE_FILE = new URL(`code-highlight-${salt}.json.gz`, CACHE_DIR);

/** @type {Map<string, any>} */
const cached = (() => {
  try {
    const json = gunzipSync(readFileSync(CACHE_FILE)).toString();
    return new Map(Object.entries(JSON.parse(json)));
  } catch {
    return new Map();
  }
})();
/** @type {Map<string, any>} */
const used = new Map();

export function saveCodeHighlightCache() {
  if (used.size === 0) return;
  mkdirSync(CACHE_DIR, { recursive: true });
  writeFileSync(CACHE_FILE, gzipSync(JSON.stringify(Object.fromEntries(used))));
}

/**
 * @param {string} code
 * @param {string} lang
 * @param {string} meta
 */
async function cachedHighlight(code, lang, meta) {
  const key = createHash("sha256")
    .update(`${lang}\0${meta}\0${code}`)
    .digest("base64url");
  let node = cached.get(key);
  if (node === undefined) {
    node = await highlight(code, lang, meta);
    delete node.position;
    node = structuredClone(node);
  }
  used.set(key, node);
  return structuredClone(node);
}

/**
 * @param {string} code
 * @param {string} lang
 * @param {string} meta
 */
async function highlight(code, lang, meta) {
  const options = {
    theme: codeTheme,
    meta: { __raw: meta, language: lang },
    transformers: codeTransformers(),
  };
  const cargo = lang === "cargo" || lang === "rustc";
  if (cargo) await (await getSingletonHighlighter()).loadLanguage("rust");
  const grammar =
    lang === "pseudo" ? pseudo : cargo ? cargoGrammar : (GRAMMAR[lang] ?? lang);
  const root = await codeToHast(code, {
    ...options,
    lang: /** @type {any} */ (grammar),
  }).catch(() => {
    console.warn(
      `[code] Shiki no tiene gramática para "${lang}": añádela a GRAMMAR o usa otro lenguaje`,
    );
    return codeToHast(code, { ...options, lang: "plaintext" });
  });
  return root.children[0];
}

/** @type {NonNullable<import("@astrojs/markdown-satteri").SatteriProcessorOptions["hastPlugins"]>[number]} */
export const codeHighlight = {
  name: "wandres:code",
  element: {
    filter: ["pre"],
    visit(node, ctx) {
      const code = node.children?.find(
        (child) => child.type === "element" && child.tagName === "code",
      );
      if (code?.type !== "element") return;
      const classes = code.properties?.className;
      const language = Array.isArray(classes)
        ? classes.find(
            (name) => typeof name === "string" && name.startsWith("language-"),
          )
        : undefined;
      const data = /** @type {{ lang?: string; meta?: string } | undefined} */ (
        code.data
      );
      const lang =
        data?.lang ??
        (typeof language === "string"
          ? language.slice("language-".length)
          : "plaintext");
      if (EXCLUDED.has(lang)) return;
      const meta = data?.meta ?? "";
      return cachedHighlight(
        ctx.textContent(code).replace(/\n$/, ""),
        lang,
        meta,
      );
    },
  },
};
