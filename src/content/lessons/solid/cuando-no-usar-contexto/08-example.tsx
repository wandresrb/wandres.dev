// CORRECTO: una instancia por pestana, servida por contexto
const EditorCtx = createContext<EditorStore>();

function PestanaEditor(props: { children: JSX.Element }) {
  const editor = createEditorStore();          // instancia propia de esta pestana
  return <EditorCtx.Provider value={editor}>{props.children}</EditorCtx.Provider>;
}
