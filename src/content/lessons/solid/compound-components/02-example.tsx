import {
  createContext, useContext, createSignal, For, Show, type JSX,
} from "solid-js";

type TabsApi = {
  activo: () => number;
  activar: (i: number) => void;
  registrar: (label: string) => number;
};
const TabsCtx = createContext<TabsApi>();

function Tabs(props: { children: JSX.Element }) {
  const [activo, setActivo] = createSignal(0);
  const [labels, setLabels] = createSignal<string[]>([]);
  const api: TabsApi = {
    activo,
    activar: setActivo,
    registrar(label) {
      const idx = labels().length;
      setLabels((prev) => [...prev, label]);
      return idx;
    },
  };
  return (
    <TabsCtx.Provider value={api}>
      <div role="tablist">
        <For each={labels()}>
          {(label, i) => (
            <button
              role="tab"
              aria-selected={api.activo() === i()}
              onClick={() => api.activar(i())}
            >
              {label}
            </button>
          )}
        </For>
      </div>
      {props.children}
    </TabsCtx.Provider>
  );
}

function Tab(props: { label: string; children: JSX.Element }) {
  const api = useContext(TabsCtx)!;
  const idx = api.registrar(props.label);
  return <Show when={api.activo() === idx}>{props.children}</Show>;
}
