import js from "@eslint/js";
import tseslint from "typescript-eslint";
import astro from "eslint-plugin-astro";
import solid from "eslint-plugin-solid/configs/v2";
import globals from "globals";

const directiva =
  /^[\s*]*(eslint-disable|eslint-enable|@ts-expect-error|@ts-ignore|@ts-nocheck|@ts-check|prettier-ignore|@vite-ignore|c8 ignore|istanbul ignore|@jsxImportSource|@refresh|[#@]__PURE__|globals?\s)/;

const soloTipos = (texto) => {
  let resto = texto;
  while (/\{[^{}]*\}/.test(resto)) resto = resto.replace(/\{[^{}]*\}/g, "");
  return /^[\s*]*((@(type|returns?|satisfies|this)|@(param|property|typedef|template|callback)[ \t]+[\w$.[\]]+)[\s*]*)+$/.test(
    resto,
  );
};

const sinComentarios = {
  meta: {
    type: "suggestion",
    messages: {
      comentario:
        "No se escriben comentarios: solo directivas que el código necesita (ver CLAUDE.md).",
    },
    schema: [],
  },
  create(context) {
    const { sourceCode, filename } = context;
    return {
      AstroHTMLComment(nodo) {
        context.report({ node: nodo, messageId: "comentario" });
      },
      Program() {
        for (const comentario of sourceCode.getAllComments()) {
          const { type, value } = comentario;
          if (type === "Shebang") continue;
          if (type === "Line" && /^\/\s*<reference\s/.test(value)) continue;
          if (directiva.test(value) && !/\s--\s/.test(value)) continue;
          if (
            type === "Block" &&
            /\.m?js$/.test(filename) &&
            value.startsWith("*") &&
            soloTipos(value)
          )
            continue;
          context.report({ loc: comentario.loc, messageId: "comentario" });
        }
      },
    };
  },
};

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/build/**",
      "**/.astro/**",
      "**/.wrangler/**",
      "**/coverage/**",
      "**/node_modules/**",
      "src/content/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...astro.configs.recommended,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
  },
  {
    plugins: { local: { rules: { "sin-comentarios": sinComentarios } } },
    rules: {
      "local/sin-comentarios": "error",
      "no-empty": ["error", { allowEmptyCatch: true }],
    },
  },
  {
    files: ["**/*.tsx"],
    ...solid,
  },
  {
    files: ["**/*.tsx"],
    rules: {
      "no-unassigned-vars": "off",
      "solid/reactivity": "off",
      "solid/prefer-structured-class": "off",
      "solid/jsx-no-undef": ["error", { typescriptEnabled: true }],
      "solid/no-unknown-namespaces": "off",
    },
  },
  {
    files: ["src/**/*.tsx", "src/**/*.astro"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='style']",
          message:
            "La CSP bloquea los atributos style: usa clases o `styled` de @ui/solid/style.",
        },
      ],
    },
  },
  {
    files: ["**/*.test.ts", "**/tests/**/*.ts"],
    rules: {
      "@typescript-eslint/no-explicit-any": "off",
    },
  },
  {
    rules: {
      "@typescript-eslint/no-unused-vars": [
        "error",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
          caughtErrorsIgnorePattern: "^_",
        },
      ],
    },
  },
);
