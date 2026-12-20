/** @jsxImportSource @solidjs/web */
import { setScheme } from "@ui/primitives/theme";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@ui/solid/dialog";
import {
  ArrowRightIcon,
  BookOpenIcon,
  ChartNoAxesColumnIcon,
  CornerDownLeftIcon,
  LightbulbIcon,
  LogInIcon,
  MoonIcon,
  RotateCcwIcon,
  SearchIcon,
  SquareTerminalIcon,
  SunIcon,
  XIcon,
} from "@ui/solid/icons";
import { PROGRESS, REVIEW } from "@lib/app-paths";
import {
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  For,
  Match,
  onSettled,
  Show,
  Switch,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import RouteMark from "./RouteMark";
import { decodeMark } from "./routes";
import {
  expandStudySearchGroups,
  isStudySearchGroups,
  type StudySearchItem,
} from "../../lib/study/search-model";
import {
  matchRange,
  normalizeStudySearch,
  prepareStudySearch,
  searchStudy,
  type PreparedStudySearchGroup,
} from "../../lib/study/search-match";

const GROUP_LIMIT = 4;
const START_ROUTES = 3;

type TypeKey = "rutas" | "lecciones" | "ejercicios" | "momentos";
type Tab = "todo" | TypeKey;

const TYPES: {
  key: TypeKey;
  heading: string;
  noun: string;
  article: string;
}[] = [
  { key: "rutas", heading: "Rutas", noun: "rutas", article: "las" },
  { key: "lecciones", heading: "Lecciones", noun: "lecciones", article: "las" },
  {
    key: "ejercicios",
    heading: "Ejercicios",
    noun: "ejercicios",
    article: "los",
  },
  { key: "momentos", heading: "Momentos", noun: "momentos", article: "los" },
];

let index:
  { url: string; data: Promise<PreparedStudySearchGroup[]> } | undefined;
export function loadStudySearch(url: string) {
  if (index?.url !== url) {
    const data = (async () => {
      const response = await fetch(url, {
        cache: "force-cache",
        credentials: "omit",
      });
      if (!response.ok) throw new Error("search_unavailable");
      const groups = expandStudySearchGroups(await response.json());
      if (!isStudySearchGroups(groups)) throw new Error("invalid_search_index");
      return prepareStudySearch(groups);
    })();
    index = { url, data };
    data.catch(() => {
      if (index?.data === data) index = undefined;
    });
  }
  return index.data;
}

type IconKind =
  | "route"
  | "lesson"
  | "exercise"
  | "moment"
  | "review"
  | "progress"
  | "theme"
  | "signIn"
  | "more";

interface Row {
  label: string;
  meta?: string | undefined;
  icon: IconKind;
  mark?: string | undefined;
  plain?: boolean;
  run: () => void;
  stays?: boolean;
}
interface Section {
  heading?: string;
  rows: Row[];
}

const ICON_OF: Record<TypeKey, IconKind> = {
  rutas: "route",
  lecciones: "lesson",
  ejercicios: "exercise",
  momentos: "moment",
};

function RowIcon(props: { row: Row; dark: boolean }) {
  const cls = "size-4";
  return (
    <Switch>
      <Match when={props.row.icon === "route"}>
        <RouteMark mark={decodeMark(props.row.mark)} class={cls} />
      </Match>
      <Match when={props.row.icon === "lesson"}>
        <BookOpenIcon class={cls} />
      </Match>
      <Match when={props.row.icon === "exercise"}>
        <SquareTerminalIcon class={cls} />
      </Match>
      <Match when={props.row.icon === "moment"}>
        <LightbulbIcon class={cls} />
      </Match>
      <Match when={props.row.icon === "review"}>
        <RotateCcwIcon class={cls} />
      </Match>
      <Match when={props.row.icon === "progress"}>
        <ChartNoAxesColumnIcon class={cls} />
      </Match>
      <Match when={props.row.icon === "theme"}>
        {props.dark ? <SunIcon class={cls} /> : <MoonIcon class={cls} />}
      </Match>
      <Match when={props.row.icon === "signIn"}>
        <LogInIcon class={cls} />
      </Match>
      <Match when={props.row.icon === "more"}>
        <ArrowRightIcon class={cls} />
      </Match>
    </Switch>
  );
}

const isDark = () => document.documentElement.classList.contains("dark");

export default function LearnSearchPalette(props: {
  indexUrl: string;
  signedIn: boolean;
  open: boolean;
  changeOpen: (next: boolean) => void;
}) {
  const listId = createUniqueId();
  const [groups, setGroups] = createSignal<PreparedStudySearchGroup[]>([]);
  const [status, setStatus] = createSignal<"loading" | "ready" | "error">(
    "loading",
  );
  const [query, setQuery] = createSignal("");
  const [tab, setTab] = createSignal<Tab>("todo");
  const [active, setActive] = createSignal(0);
  const [dark, setDark] = createSignal(false);
  let input!: HTMLInputElement;
  let list: HTMLDivElement | undefined;

  async function load() {
    setStatus("loading");
    try {
      setGroups(await loadStudySearch(props.indexUrl));
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }
  onSettled(() => {
    setDark(isDark());
    void load();
  });

  const text = () => query().trim();
  const searching = () => normalizeStudySearch(query()) !== "";

  const found = createMemo(() => {
    const byHeading = new Map(
      searchStudy(groups(), query(), Infinity).map((g) => [g.heading, g.items]),
    );
    const present = new Set(groups().map((group) => group.heading));
    return TYPES.filter((type) => present.has(type.heading)).map((type) => ({
      ...type,
      items: byHeading.get(type.heading) ?? [],
    }));
  });
  const tabs = createMemo(() => [
    {
      key: "todo" as Tab,
      label: "Todo",
      count: found().reduce((sum, type) => sum + type.items.length, 0),
    },
    ...found().map((type) => ({
      key: type.key as Tab,
      label: type.heading,
      count: type.items.length,
    })),
  ]);
  const current = () => found().find((type) => type.key === tab());

  const go = (href: string) => () => location.assign(href);
  const itemRow = (type: TypeKey, item: StudySearchItem): Row => ({
    label: item.label,
    meta: item.meta,
    icon: ICON_OF[type],
    mark: item.mark,
    run: go(item.href),
  });
  const moreRow = (type: (typeof TYPES)[number], count: number): Row => ({
    label: `Ver ${type.article} ${count} ${type.noun}`,
    icon: "more",
    plain: true,
    stays: true,
    run: () => pick(type.key),
  });

  const sections = createMemo<Section[]>(() => {
    const types = found();
    const selected = current();
    if (selected)
      return [
        { rows: selected.items.map((item) => itemRow(selected.key, item)) },
      ];
    if (searching())
      return types
        .filter((type) => type.items.length > 0)
        .map((type) => ({
          heading: type.heading,
          rows: [
            ...type.items
              .slice(0, GROUP_LIMIT)
              .map((item) => itemRow(type.key, item)),
            ...(type.items.length > GROUP_LIMIT
              ? [moreRow(type, type.items.length)]
              : []),
          ],
        }));
    const start: Section[] = [];
    const routes = types.find((type) => type.key === "rutas");
    if (routes && routes.items.length > 0)
      start.push({
        heading: "Para empezar",
        rows: [
          ...routes.items
            .slice(0, START_ROUTES)
            .map((item) => itemRow("rutas", item)),
          ...(routes.items.length > START_ROUTES
            ? [moreRow(routes, routes.items.length)]
            : []),
        ],
      });
    const actions: Row[] = props.signedIn
      ? [
          {
            label: "Ir a Repaso",
            icon: "review",
            plain: true,
            run: go(REVIEW),
          },
          {
            label: "Ver mi progreso",
            icon: "progress",
            plain: true,
            run: go(PROGRESS),
          },
        ]
      : [
          {
            label: "Iniciar sesión",
            icon: "signIn",
            plain: true,
            run: go("/sign-in"),
          },
        ];
    actions.push({
      label: "Cambiar tema",
      meta: dark() ? "Oscuro" : "Claro",
      icon: "theme",
      plain: true,
      stays: true,
      run: () => {
        setScheme(isDark() ? "light" : "dark");
        setDark(isDark());
      },
    });
    return [...start, { heading: "Acciones", rows: actions }];
  });

  const flat = createMemo(() => sections().flatMap((section) => section.rows));
  const rowId = (i: number) => `${listId}-${i}`;
  const offsets = createMemo(() => {
    let n = 0;
    return sections().map((section) => {
      const start = n;
      n += section.rows.length;
      return start;
    });
  });
  const activeIndex = () => Math.min(active(), Math.max(flat().length - 1, 0));

  function pick(next: Tab) {
    setTab(next);
    setActive(0);
    input.focus();
  }
  function choose(i: number) {
    const row = flat()[i];
    if (!row) return;
    row.run();
    if (row.stays) input.focus();
    else props.changeOpen(false);
  }
  createEffect(
    () => rowId(activeIndex()),
    (id) => {
      list
        ?.querySelector(`[id="${id}"]`)
        ?.scrollIntoView({ block: "nearest" });
    },
  );

  const onKeyDown: JSX.EventHandler<HTMLInputElement, KeyboardEvent> = (e) => {
    const total = flat().length;
    const order: Tab[] = tabs().map((t) => t.key);
    const field = e.currentTarget;
    const atEdge =
      !field.value ||
      (field.selectionStart === field.selectionEnd &&
        (field.selectionStart === 0 ||
          field.selectionStart === field.value.length));
    switch (e.key) {
      case "ArrowDown":
      case "ArrowUp": {
        e.preventDefault();
        if (!total) return;
        const step = e.key === "ArrowDown" ? 1 : -1;
        setActive((activeIndex() + step + total) % total);
        return;
      }
      case "ArrowLeft":
      case "ArrowRight": {
        if (!atEdge || e.shiftKey || e.altKey || e.metaKey || e.ctrlKey) return;
        e.preventDefault();
        const step = e.key === "ArrowRight" ? 1 : -1;
        const at = order.indexOf(tab());
        pick(order[(at + step + order.length) % order.length]!);
        return;
      }
      case "Enter":
        e.preventDefault();
        choose(activeIndex());
        return;
      case "Escape":
        e.preventDefault();
        e.stopPropagation();
        if (query()) {
          setQuery("");
          field.value = "";
          setActive(0);
        } else props.changeOpen(false);
        return;
    }
  };

  const placeholder = () =>
    current()
      ? `Buscar en ${current()!.noun}`
      : "Buscar rutas, lecciones y ejercicios";
  const scope = () => (current() ? ` en ${current()!.noun}` : "");

  return (
    <Dialog open={props.open} onOpenChange={props.changeOpen}>
      <DialogContent
        showCloseButton={false}
        class="top-[min(7rem,8dvh)] flex h-140 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-150 translate-y-0 flex-col gap-0 overflow-hidden rounded-2xl! border border-border/80 bg-card p-0 text-foreground shadow-xl ring-0"
      >
        <DialogHeader class="sr-only">
          <DialogTitle>Buscar</DialogTitle>
          <DialogDescription>
            Busca rutas, lecciones, ejercicios y momentos por título o concepto.
          </DialogDescription>
        </DialogHeader>
        <div class="flex h-15 flex-none items-center gap-2.5 pr-2 pl-4.5 text-muted-foreground">
          <SearchIcon aria-hidden="true" class="size-4.5 shrink-0" />
          <input
            ref={input}
            autofocus
            type="text"
            role="combobox"
            aria-label="Buscar"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              flat().length > 0 && status() === "ready"
                ? rowId(activeIndex())
                : undefined
            }
            autocomplete="off"
            autocorrect="off"
            spellcheck="false"
            placeholder={placeholder()}
            class="h-11 min-w-0 flex-auto bg-transparent text-[17px] leading-[1.4] text-foreground outline-none placeholder:text-muted-foreground"
            value={query()}
            onInput={(e) => {
              setQuery(e.currentTarget.value);
              setActive(0);
            }}
            onKeyDown={onKeyDown}
          />
          <button
            type="button"
            aria-label="Cerrar búsqueda"
            class="flex size-11 flex-none items-center justify-center rounded-[10px] text-muted-foreground transition-colors hover:bg-foreground/6 hover:text-foreground focus-ring"
            onClick={() => props.changeOpen(false)}
          >
            <XIcon aria-hidden="true" class="size-4.5" />
          </button>
        </div>

        <div
          role="tablist"
          aria-label="Tipo de resultado"
          class="flex flex-none flex-wrap gap-1 border-b border-border px-3.5 pt-0.5 pb-3"
        >
          <For each={tabs()}>
            {(item) => (
              <button
                type="button"
                role="tab"
                aria-selected={tab() === item.key ? "true" : "false"}
                class="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm leading-none text-muted-foreground transition-colors hover:bg-foreground/4 hover:text-foreground focus-ring aria-selected:bg-foreground/8 aria-selected:font-semibold aria-selected:text-foreground"
                onClick={() => pick(item.key)}
              >
                {item.label}
                <Show when={searching() && status() === "ready"}>
                  <span class="text-xs font-medium text-muted-foreground tabular-nums">
                    {item.count}
                  </span>
                </Show>
              </button>
            )}
          </For>
        </div>

        <div
          ref={list}
          class="min-h-0 flex-auto overflow-y-auto px-2 pt-1 pb-2.5"
        >
          <Switch>
            <Match when={status() === "loading"}>
              <div role="status" aria-label="Cargando resultados">
                <p class="px-3 pt-3.5 pb-1.5 text-[13px] font-medium text-muted-foreground">
                  Cargando…
                </p>
                <For
                  each={["w-[62%]", "w-[48%]", "w-[70%]", "w-[40%]", "w-[56%]"]}
                >
                  {(width) => (
                    <div
                      aria-hidden="true"
                      class="flex min-h-11 items-center gap-3 px-3"
                    >
                      <span class="size-4.5 rounded-[5px] bg-muted motion-safe:animate-pulse" />
                      <span
                        class={[
                          "h-3 rounded-md bg-muted motion-safe:animate-pulse",
                          width,
                        ]}
                      />
                    </div>
                  )}
                </For>
              </div>
            </Match>
            <Match when={status() === "error"}>
              <div role="status" class="px-3">
                <p class="pt-7 pb-1 text-[15px] leading-normal">
                  No pudimos cargar la búsqueda.
                </p>
                <p class="text-sm text-muted-foreground">
                  Revisa tu conexión y vuelve a intentarlo.
                </p>
                <button
                  type="button"
                  class="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-3 focus-ring"
                  onClick={() => void load()}
                >
                  Reintentar
                </button>
              </div>
            </Match>
            <Match when={flat().length === 0}>
              <div role="status" class="px-3">
                <p class="pt-7 pb-1 text-[15px] leading-normal">
                  Nada coincide con «{text()}»{scope()}.
                </p>
                <p class="text-sm text-muted-foreground">
                  Prueba con el nombre de una estructura, una operación o un
                  lenguaje.
                </p>
                <Show when={tab() !== "todo"}>
                  <button
                    type="button"
                    class="inline-flex min-h-11 items-center text-sm font-medium underline underline-offset-3 focus-ring"
                    onClick={() => pick("todo")}
                  >
                    Buscar en todo
                  </button>
                </Show>
              </div>
            </Match>
            <Match when={true}>
              <div id={listId} role="listbox" aria-label="Resultados">
                <For each={sections()}>
                  {(section, s) => (
                    <div role="group" aria-label={section.heading}>
                      <Show when={section.heading}>
                        <p
                          aria-hidden="true"
                          class="px-3 pt-3.5 pb-1.5 text-[13px] leading-snug font-medium text-muted-foreground"
                        >
                          {section.heading}
                        </p>
                      </Show>
                      <For each={section.rows}>
                        {(row, r) => {
                          const i = () => offsets()[s()]! + r();
                          const on = () => i() === activeIndex();
                          const range = () =>
                            row.plain
                              ? undefined
                              : matchRange(row.label, text());
                          return (
                            <div
                              role="option"
                              id={rowId(i())}
                              aria-selected={on() ? "true" : "false"}
                              class={[
                                "flex min-h-11 cursor-pointer items-center gap-3 rounded-[10px] px-3 text-[15px] leading-snug aria-selected:bg-foreground/6",
                                {
                                  "text-sm text-muted-foreground":
                                    row.icon === "more",
                                },
                              ]}
                              onPointerMove={() => setActive(i())}
                              onClick={() => choose(i())}
                            >
                              <span
                                aria-hidden="true"
                                class={[
                                  "flex w-4.5 flex-none justify-center text-muted-foreground",
                                  { "text-foreground": on() },
                                ]}
                              >
                                <RowIcon row={row} dark={dark()} />
                              </span>
                              <span
                                class={[
                                  "min-w-0 flex-auto truncate",
                                  {
                                    "underline underline-offset-3 decoration-muted-foreground/45":
                                      row.icon === "more",
                                  },
                                ]}
                              >
                                <Show when={range()} fallback={row.label}>
                                  {(at) => (
                                    <>
                                      {row.label.slice(0, at()[0])}
                                      <span class="font-semibold underline decoration-foreground/35 decoration-1 underline-offset-3">
                                        {row.label.slice(at()[0], at()[1])}
                                      </span>
                                      {row.label.slice(at()[1])}
                                    </>
                                  )}
                                </Show>
                              </span>
                              <Show when={row.meta}>
                                <span class="max-w-[42%] flex-none truncate text-[13px] text-muted-foreground">
                                  {row.meta}
                                </span>
                              </Show>
                              <span
                                aria-hidden="true"
                                class="flex w-5.5 flex-none justify-center text-muted-foreground"
                              >
                                <Show when={on()}>
                                  <CornerDownLeftIcon class="size-4" />
                                </Show>
                              </span>
                            </div>
                          );
                        }}
                      </For>
                    </div>
                  )}
                </For>
              </div>
            </Match>
          </Switch>
        </div>

        <div
          aria-hidden="true"
          class="flex min-h-12 flex-none flex-wrap items-center gap-x-5 gap-y-1.5 border-t border-border bg-muted/35 px-4 py-2 text-[13px] text-muted-foreground"
        >
          <Shortcut label="Cerrar" keys={["esc"]} />
          <Shortcut label="Moverte" keys={["↑", "↓"]} />
          <Shortcut label="Cambiar tipo" keys={["←", "→"]} />
          <span class="flex-auto" />
          <Shortcut label="Abrir" keys={["↵"]} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Shortcut(props: { label: string; keys: string[] }) {
  return (
    <span class="inline-flex items-center gap-1.5">
      {props.label}
      <For each={props.keys}>
        {(key) => (
          <kbd class="inline-flex h-5.5 min-w-5.5 items-center justify-center rounded-md border border-border bg-card px-1.25 font-mono text-xs leading-none font-medium text-foreground shadow-[0_1px_0_var(--border)]">
            {key}
          </kbd>
        )}
      </For>
    </span>
  );
}
