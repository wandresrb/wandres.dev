import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands";
import { cpp } from "@codemirror/lang-cpp";
import { rust } from "@codemirror/lang-rust";
import {
  bracketMatching,
  HighlightStyle,
  indentOnInput,
  indentUnit,
  syntaxHighlighting,
  syntaxTree,
} from "@codemirror/language";
import { linter, type Diagnostic } from "@codemirror/lint";
import { EditorState } from "@codemirror/state";
import {
  drawSelection,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  keymap,
  lineNumbers,
  placeholder,
} from "@codemirror/view";
import { tags as t } from "@lezer/highlight";

export type Lenguaje = "rust" | "cpp";

const resaltado = HighlightStyle.define([
  {
    tag: [t.keyword, t.controlKeyword, t.modifier, t.self],
    color: "var(--syntax-token-keyword)",
  },
  {
    tag: [t.string, t.special(t.string), t.character],
    color: "var(--syntax-token-string)",
  },
  {
    tag: [t.function(t.variableName), t.function(t.propertyName), t.macroName],
    color: "var(--syntax-token-function)",
  },
  {
    tag: [t.number, t.bool, t.null, t.constant(t.variableName)],
    color: "var(--syntax-token-constant)",
  },
  {
    tag: [t.typeName, t.className, t.namespace],
    color: "var(--syntax-token-function)",
  },
  {
    tag: [t.lineComment, t.blockComment],
    color: "var(--syntax-token-comment)",
    fontStyle: "italic",
  },
  {
    tag: [t.punctuation, t.bracket, t.operator, t.separator],
    color: "var(--syntax-token-punctuation)",
  },
  { tag: t.invalid, color: "var(--syntax-token-deleted)" },
]);

const tema = EditorView.theme({
  "&": {
    color: "var(--syntax-foreground)",
    backgroundColor: "transparent",
    fontSize: "clamp(0.875rem, 0.8rem + 0.25vw, 0.95rem)",
  },
  "&.cm-focused": { outline: "none" },
  ".cm-scroller": {
    fontFamily: "var(--font-family-code)",
    lineHeight: "1.7",
    overflow: "auto",
  },
  ".cm-content": {
    padding: "0.875rem 0",
    caretColor: "var(--gold)",
    minHeight: "calc(1.7em * 4 + 1.75rem)",
  },
  ".cm-line": { padding: "0 1rem 0 0.75rem" },
  ".cm-gutters": {
    backgroundColor: "transparent",
    color: "var(--muted-foreground)",
    border: "none",
    paddingLeft: "0.5rem",
  },
  ".cm-lineNumbers .cm-gutterElement": {
    minWidth: "2ch",
    opacity: "0.6",
  },
  ".cm-activeLine": {
    backgroundColor: "color-mix(in oklab, var(--foreground) 4%, transparent)",
  },
  "&:not(.cm-focused) .cm-activeLine": { backgroundColor: "transparent" },
  "&:not(.cm-focused) .cm-activeLineGutter.cm-gutterElement": {
    color: "var(--muted-foreground)",
    opacity: "0.6",
  },
  ".cm-activeLineGutter": {
    backgroundColor: "transparent",
    color: "var(--foreground)",
  },
  ".cm-activeLineGutter.cm-gutterElement": { opacity: "1" },
  ".cm-cursor, .cm-dropCursor": {
    borderLeftColor: "var(--gold)",
    borderLeftWidth: "2px",
  },
  "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, ::selection":
    {
      backgroundColor: "color-mix(in oklab, var(--gold) 28%, transparent)",
    },
  "&.cm-focused .cm-matchingBracket": {
    backgroundColor: "color-mix(in oklab, var(--gold) 22%, transparent)",
    outline: "1px solid color-mix(in oklab, var(--gold) 55%, transparent)",
  },
  ".cm-placeholder": { color: "var(--muted-foreground)" },
  ".cm-lintRange-warning": {
    backgroundImage: "none",
    textDecoration: "underline wavy var(--warning)",
    textUnderlineOffset: "3px",
  },
  ".cm-tooltip": {
    border: "1px solid var(--border)",
    borderRadius: "var(--radius-lg)",
    backgroundColor: "var(--popover)",
    color: "var(--popover-foreground)",
    overflow: "hidden",
  },
  ".cm-tooltip-lint": { padding: "0" },
  ".cm-diagnostic": {
    padding: "0.5rem 0.75rem",
    fontFamily: "var(--font-family-body, inherit)",
    fontSize: "0.875rem",
  },
  ".cm-diagnostic-warning": { borderLeft: "3px solid var(--warning)" },
});

export function erroresDeSintaxis(state: EditorState): Diagnostic[] {
  const errores: Diagnostic[] = [];
  syntaxTree(state).iterate({
    enter: (nodo) => {
      if (!nodo.type.isError) return;
      const desde = nodo.from;
      const hasta = Math.min(state.doc.length, Math.max(nodo.to, desde + 1));
      if (errores.some((e) => e.from === desde)) return;
      errores.push({
        from: desde,
        to: hasta,
        severity: "warning",
        message:
          "Aquí el editor no entiende el código: revisa si falta o sobra algo, como un ; o un paréntesis.",
      });
    },
  });
  return errores;
}

export function crearEditor(opciones: {
  padre: HTMLElement;
  lenguaje: Lenguaje;
  codigo: string;
  etiqueta: string;
  soloLectura?: boolean;
  textoVacio?: string;
  alCambiar?: (codigo: string) => void;
  alMover?: (linea: number, columna: number) => void;
  alEnviar?: () => void;
}): EditorView {
  const soloLectura = opciones.soloLectura ?? false;
  return new EditorView({
    parent: opciones.padre,
    state: EditorState.create({
      doc: opciones.codigo,
      extensions: [
        opciones.lenguaje === "rust" ? rust() : cpp(),
        indentUnit.of("    "),
        EditorState.tabSize.of(4),
        lineNumbers(),
        drawSelection(),
        syntaxHighlighting(resaltado),
        bracketMatching(),
        tema,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          "aria-label": opciones.etiqueta,
          spellcheck: "false",
          autocorrect: "off",
          autocapitalize: "off",
          translate: "no",
        }),
        ...(soloLectura
          ? [EditorState.readOnly.of(true), EditorView.editable.of(false)]
          : [
              history(),
              indentOnInput(),
              closeBrackets(),
              highlightActiveLine(),
              highlightActiveLineGutter(),
              placeholder(opciones.textoVacio ?? "Escribe aquí tu código"),
              linter((view) => erroresDeSintaxis(view.state), { delay: 700 }),
              keymap.of([
                {
                  key: "Mod-Enter",
                  run: () => {
                    opciones.alEnviar?.();
                    return true;
                  },
                },
                ...closeBracketsKeymap,
                ...defaultKeymap,
                ...historyKeymap,
                indentWithTab,
              ]),
              EditorView.updateListener.of((u) => {
                if (u.docChanged) opciones.alCambiar?.(u.state.doc.toString());
                if (u.docChanged || u.selectionSet) {
                  const cabeza = u.state.selection.main.head;
                  const linea = u.state.doc.lineAt(cabeza);
                  opciones.alMover?.(linea.number, cabeza - linea.from + 1);
                }
              }),
            ]),
      ],
    }),
  });
}
