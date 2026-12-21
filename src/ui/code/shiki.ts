import {
  bundledLanguages,
  type BuiltinLanguage,
  createCssVariablesTheme,
  type LanguageRegistration,
  type ShikiTransformer,
} from "shiki";

type Element = Parameters<NonNullable<ShikiTransformer["pre"]>>[0];

export const codeTheme = createCssVariablesTheme({
  name: "wandres",
  variablePrefix: "--syntax-",
  fontStyle: true,
});

const rustSource = { patterns: [{ include: "source.rust" }] };

const labels = {
  patterns: [
    { match: "\\^+.*$", name: "markup.deleted" },
    { match: "\\++", name: "markup.inserted" },
    { match: "~+", name: "markup.changed" },
    { match: "(?<=\\s|^)-+(?=\\s|$).*$", name: "entity.name.function" },
    { match: "\\|", name: "punctuation.separator" },
  ],
};

const status = {
  patterns: [
    { match: "[\\w-]+(?= v\\d)", name: "entity.name.function" },
    { match: "\\bv\\d+\\.\\d+\\.\\d+[\\w.+-]*", name: "constant.numeric" },
    { match: "`[^`]*/[^`]*`", name: "markup.underline.link" },
    { match: "`[^`]*`", name: "string.quoted.other" },
    { match: "\\((?:/|[A-Za-z]:)[^)]*\\)", name: "markup.underline.link" },
    { match: "\\[[^\\]]*\\]", name: "comment" },
    { match: "\\b\\d+(?:\\.\\d+)?s\\b", name: "constant.numeric" },
  ],
};

const cargo: LanguageRegistration = {
  name: "cargo",
  scopeName: "source.cargo",
  repository: {},
  embeddedLangsLazy: ["rust"],
  patterns: [
    {
      match:
        "^(\\s*)(Compiling|Checking|Finished|Running|Creating|Fresh|Updating|Locking|Adding|Removing|Downloading|Downloaded|Documenting|Installing|Installed|Packaging|Packaged|Verifying|Uploading|Uploaded|Blocking|Doc-tests|Generated|Summary)(\\s.*)?$",
      captures: {
        2: { name: "markup.inserted strong" },
        3: status,
      },
    },
    {
      match: "^(error)(\\[E\\d{4}\\])?(:)(.*)$",
      captures: {
        1: { name: "markup.deleted strong" },
        2: { name: "markup.deleted strong" },
        3: { name: "markup.deleted strong" },
        4: { name: "strong" },
      },
    },
    {
      match: "^(warning)(\\[[\\w:]+\\])?(:)(.*)$",
      captures: {
        1: { name: "markup.changed strong" },
        2: { name: "markup.changed strong" },
        3: { name: "markup.changed strong" },
        4: { name: "strong" },
      },
    },
    {
      match: "^(\\s*=\\s*)?(help)(:)(.*)$",
      captures: {
        1: { name: "punctuation.separator" },
        2: { name: "markup.inserted strong" },
        3: { name: "markup.inserted strong" },
        4: { name: "strong" },
      },
    },
    {
      match: "^(\\s*=\\s*)?(note)(:)(.*)$",
      captures: {
        1: { name: "punctuation.separator" },
        2: { name: "entity.name.function strong" },
        3: { name: "entity.name.function strong" },
        4: { name: "strong" },
      },
    },
    {
      match: "^(\\s*)(-->|:::)(\\s+)(\\S+)$",
      captures: {
        2: { name: "punctuation.separator" },
        4: { name: "markup.underline.link" },
      },
    },
    {
      match: "^(\\s*\\d+ )(-)( .*)?$",
      captures: {
        1: { name: "punctuation.separator" },
        2: { name: "markup.deleted" },
        3: { name: "markup.deleted" },
      },
    },
    {
      match: "^(\\s*\\d+ )(\\+)( .*)?$",
      captures: {
        1: { name: "punctuation.separator" },
        2: { name: "markup.inserted" },
        3: { name: "markup.inserted" },
      },
    },
    {
      match: "^(\\s*\\d+ )(\\|)(.*)$",
      captures: {
        1: { name: "punctuation.separator" },
        2: { name: "punctuation.separator" },
        3: rustSource,
      },
    },
    {
      match: "^(\\s+)(\\|)(.*)$",
      captures: { 2: { name: "punctuation.separator" }, 3: labels },
    },
    { match: "^\\.\\.\\.$", name: "punctuation.separator" },
    {
      match:
        "^(For more information about|Some errors have detailed explanations).*$",
      name: "comment",
    },
  ],
};

const pseudo: LanguageRegistration = {
  name: "pseudo",
  scopeName: "source.pseudo",
  repository: {},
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

const rust = (await bundledLanguages.rust()).default;

export const codeLanguages = [...rust, cargo, pseudo];

export const codeLanguageAlias = { gitignore: "shellscript" };

const customLanguages = new Map([cargo, pseudo].map((l) => [l.name, l]));

export function codeLanguage(name: string) {
  const custom = customLanguages.get(name);
  return custom
    ? {
        lang: custom,
        embeddedLangs: (custom.embeddedLangsLazy ?? []) as BuiltinLanguage[],
      }
    : { lang: name as BuiltinLanguage, embeddedLangs: [] };
}

export const removeLineBreaks: ShikiTransformer = {
  name: "remove-line-breaks",
  code(code) {
    code.children = code.children.filter(
      (node) => !(node.type === "text" && node.value === "\n"),
    );
  },
};

const button = (action: string, label: string, text: string): Element => ({
  type: "element",
  tagName: "button",
  properties: {
    type: "button",
    className: ["code-action"],
    dataCodeAction: action,
    ariaLabel: label,
  },
  children: [{ type: "text", value: text }],
});

export const codeFigure: ShikiTransformer = {
  name: "code-figure",
  root(root) {
    const title = this.options.meta?.__raw?.match(/title="([^"]*)"/)?.[1];
    const caption: Element = {
      type: "element",
      tagName: "figcaption",
      properties: { className: ["code-caption"] },
      children: [
        ...(title
          ? [
              {
                type: "element" as const,
                tagName: "span",
                properties: { className: ["code-name"] },
                children: [{ type: "text" as const, value: title }],
              },
            ]
          : []),
        {
          type: "element",
          tagName: "span",
          properties: { className: ["code-actions"] },
          children: [
            button("line-numbers", "Mostrar números de línea", "Líneas"),
            button("copy", "Copiar código", "Copiar"),
          ],
        },
      ],
    };
    root.children = [
      {
        type: "element",
        tagName: "figure",
        properties: {
          className: ["code-figure", "not-prose"],
          dataCodeBlock: "",
        },
        children: [caption, ...(root.children as Element[])],
      },
    ];
  },
};

export const markdownCodeTransformers = [removeLineBreaks, codeFigure];
