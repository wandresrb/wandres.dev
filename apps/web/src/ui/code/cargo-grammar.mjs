// @ts-check

const fuente = { patterns: [{ include: "source.rust" }] };

const etiquetas = {
  patterns: [
    { match: "\\^+.*$", name: "markup.deleted" },
    { match: "\\++", name: "markup.inserted" },
    { match: "~+", name: "markup.changed" },
    { match: "(?<=\\s|^)-+(?=\\s|$).*$", name: "entity.name.function" },
    { match: "\\|", name: "punctuation.separator" },
  ],
};

const estado = {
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

export const cargoGrammar = {
  name: "cargo",
  scopeName: "source.cargo",
  embeddedLangs: ["rust"],
  patterns: [
    {
      match:
        "^(\\s*)(Compiling|Checking|Finished|Running|Creating|Fresh|Updating|Locking|Adding|Removing|Downloading|Downloaded|Documenting|Installing|Installed|Packaging|Packaged|Verifying|Uploading|Uploaded|Blocking|Doc-tests|Generated|Summary)(\\s.*)?$",
      captures: {
        2: { name: "markup.inserted strong" },
        3: estado,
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
        3: fuente,
      },
    },
    {
      match: "^(\\s+)(\\|)(.*)$",
      captures: { 2: { name: "punctuation.separator" }, 3: etiquetas },
    },
    { match: "^\\.\\.\\.$", name: "punctuation.separator" },
    {
      match:
        "^(For more information about|Some errors have detailed explanations).*$",
      name: "comment",
    },
  ],
};
