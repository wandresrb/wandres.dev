// @ts-check
import {
  transformerMetaHighlight,
  transformerNotationDiff,
  transformerNotationFocus,
  transformerNotationHighlight,
  transformerRemoveLineBreak,
} from "@shikijs/transformers";
import { createCssVariablesTheme } from "shiki";

export const codeTheme = createCssVariablesTheme({
  name: "wandres",
  variablePrefix: "--syntax-",
  fontStyle: true,
});

const languageLabels = {
  asm: "Ensamblador",
  astro: "Astro",
  bash: "Shell",
  c: "C",
  cargo: "Salida de cargo",
  cmake: "CMake",
  cpp: "C++",
  css: "CSS",
  diff: "Diff",
  dockerfile: "Dockerfile",
  elixir: "Elixir",
  elm: "Elm",
  gitignore: ".gitignore",
  glsl: "GLSL",
  go: "Go",
  haskell: "Haskell",
  html: "HTML",
  http: "HTTP",
  ini: "INI",
  java: "Java",
  js: "JavaScript",
  json: "JSON",
  jsonc: "JSON",
  jsx: "JSX",
  kotlin: "Kotlin",
  lua: "Lua",
  makefile: "Makefile",
  markdown: "Markdown",
  md: "Markdown",
  mdx: "MDX",
  meson: "Meson",
  nginx: "nginx",
  ninja: "Ninja",
  objc: "Objective-C",
  plaintext: "Texto",
  powershell: "PowerShell",
  protobuf: "Protobuf",
  pseudo: "Pseudocódigo",
  python: "Python",
  ruby: "Ruby",
  rust: "Rust",
  rustc: "Salida de rustc",
  scheme: "Scheme",
  scss: "SCSS",
  sh: "Shell",
  shell: "Shell",
  sql: "SQL",
  svelte: "Svelte",
  swift: "Swift",
  text: "Texto",
  toml: "TOML",
  ts: "TypeScript",
  tsx: "TSX",
  txt: "Texto",
  typescript: "TypeScript",
  vim: "Vim script",
  vue: "Vue",
  wgsl: "WGSL",
  xml: "XML",
  yaml: "YAML",
};

/** @param {string} lang */
export const languageLabel = (lang) =>
  languageLabels[/** @type {keyof typeof languageLabels} */ (lang)] ??
  lang.charAt(0).toUpperCase() + lang.slice(1);

/** @param {string} value */
const text = (value) => ({ type: "text", value });
/**
 * @param {string} tagName
 * @param {Record<string, unknown>} properties
 * @param {unknown[]} children
 */
const element = (tagName, properties, children) => ({
  type: "element",
  tagName,
  properties,
  children,
});

const TOKEN_CLASS =
  /** @type {Record<string, (value: string) => string | null>} */ ({
    color: (value) => {
      if (value === "var(--syntax-foreground)") return null;
      const token = /^var\(--syntax-token-([a-z-]+)\)$/.exec(value)?.[1];
      return token ? `tok-${token}` : "";
    },
    "font-style": (value) => (value === "italic" ? "tok-italic" : ""),
    "font-weight": (value) => (value === "bold" ? "tok-bold" : ""),
    "text-decoration": (value) =>
      value === "underline" ? "tok-underline" : "",
  });

/** @returns {import("shiki").ShikiTransformer} */
export function tokenClasses() {
  return {
    name: "wandres:token-classes",
    pre(node) {
      delete node.properties.style;
    },
    span(node) {
      const style = node.properties.style;
      if (typeof style !== "string") return;
      delete node.properties.style;
      for (const declaration of style.split(";")) {
        if (!declaration.trim()) continue;
        const [property = "", value = ""] = declaration
          .split(":")
          .map((part) => part.trim());
        const name = TOKEN_CLASS[property]?.(value);
        if (name === null) continue;
        if (!name)
          throw new Error(`Estilo de Shiki sin clase: ${declaration.trim()}`);
        this.addClassToHast(node, name);
      }
    },
  };
}

const metaPatterns = {
  title: /(?:^|\s)title=(?:"([^"]*)"|'([^']*)'|(\S+))/,
  version: /(?:^|\s)version=(?:"([^"]*)"|'([^']*)'|(\S+))/,
};

/**
 * @param {string} meta
 * @param {keyof typeof metaPatterns} key
 */
function valueFromMeta(meta, key) {
  const match = meta.match(metaPatterns[key]);
  return match?.[1] ?? match?.[2] ?? match?.[3];
}

/** @returns {import("shiki").ShikiTransformer} */
export function codeBlockTransformer() {
  return {
    name: "wandres:code-block",
    root(root) {
      const pre = root.children[0];
      if (pre?.type !== "element" || pre.tagName !== "pre") return;

      const meta = this.options.meta?.__raw ?? "";
      const title = valueFromMeta(meta, "title");
      const version = valueFromMeta(meta, "version");
      const lang = String(
        this.options.meta?.language ?? this.options.lang ?? "text",
      );
      const language = languageLabel(lang);
      const lineNumbers = /(?:^|\s)(?:lineNumbers|linenos)(?=\s|$)/.test(meta);

      root.children[0] = /** @type {any} */ (
        element(
          "figure",
          {
            class: `wandres-code-block not-prose${lineNumbers ? " has-line-numbers" : ""}`,
            "data-code-block": "",
            "data-language": lang,
            ...(title ? { "data-title": title } : {}),
            ...(version ? { "data-version": version } : {}),
          },
          [
            element("figcaption", { class: "wandres-code-caption" }, [
              element("span", { class: "wandres-code-name" }, [
                text(title ?? language),
              ]),
              ...(title
                ? [
                    element("span", { class: "wandres-code-language" }, [
                      text(language),
                    ]),
                  ]
                : []),
              element("span", { class: "wandres-code-actions" }, [
                element(
                  "button",
                  {
                    type: "button",
                    class: "wandres-code-action",
                    "data-code-action": "line-numbers",
                    "aria-label": lineNumbers
                      ? "Ocultar números de línea"
                      : "Mostrar números de línea",
                    "aria-pressed": lineNumbers ? "true" : "false",
                  },
                  [text("Líneas")],
                ),
                element(
                  "button",
                  {
                    type: "button",
                    class: "wandres-code-action",
                    "data-code-action": "copy",
                    "aria-label": "Copiar código",
                  },
                  [text("Copiar")],
                ),
              ]),
            ]),
            pre,
          ],
        )
      );
    },
  };
}

export const codeTransformers = () => [
  tokenClasses(),
  transformerMetaHighlight(),
  transformerNotationDiff(),
  transformerNotationFocus(),
  transformerNotationHighlight(),
  transformerRemoveLineBreak(),
  codeBlockTransformer(),
];
