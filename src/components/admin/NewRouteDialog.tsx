/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { createMemo, createSignal, onSettled, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@ui/solid/command";
import {
  ChevronRightIcon,
  GitForkIcon,
  LandmarkIcon,
  LayersIcon,
  LibraryIcon,
  ShapesIcon,
  XIcon,
} from "@ui/solid/icons";

type Option = { value: string; label: string; hint?: string; dot?: string };
type RouteOption = {
  id: string;
  title: string;
  type: string;
  level: number;
  planned: boolean;
};
type FrameworkOption = {
  id: string;
  label: string;
  // routes: cuántas rutas cubren ya el área.
  areas: { code: string; name: string; routes: number }[];
};

interface Props {
  id: string;
  layers: Option[];
  types: Option[];
  origins: Option[];
  routes: RouteOption[];
  frameworks: FrameworkOption[];
  typeDots: Record<string, string>;
}

type Menu = "layer" | "type" | "origin" | "requires" | "areas";

const fold = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

// Filtro de los menús: sin tildes, por palabras. Cada palabra de la búsqueda
// tiene que estar en lo visible (código o nombre); no se busca en el id interno.
// Pesa más un código exacto, después un inicio de palabra, después un trozo.
function filter(_value: string, search: string, keywords: string[]) {
  const terms = fold(search).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return 1;
  const [code = "", ...rest] = keywords.map(fold);
  const words = [code, ...rest].join(" ").split(/[^a-z0-9]+/).filter(Boolean);
  const text = [code, ...rest].join(" ");
  let total = 0;
  for (const t of terms) {
    if (t === code) total += 1;
    else if (code.startsWith(t)) total += 0.9;
    else if (words.some((w) => w.startsWith(t))) total += 0.7;
    else if (text.includes(t)) total += 0.4;
    else return 0;
  }
  return total / terms.length;
}

const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

// Un chip de propiedad, como en Linear: icono y valor; atenuado si está vacío.
function Chip(props: {
  icon: (p: { class?: string }) => JSX.Element;
  label: JSX.Element;
  empty: boolean;
  open: boolean;
  onClick: () => void;
  dot?: string | undefined;
}) {
  return (
    <button
      type="button"
      aria-haspopup="listbox"
      aria-expanded={props.open ? "true" : "false"}
      onClick={props.onClick}
      class={cn(
        "inline-flex h-8 max-w-72 items-center gap-2 rounded-lg border border-border/80 px-2.5 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none",
        props.empty ? "text-muted-foreground" : "text-foreground",
        props.open && "bg-muted",
      )}
    >
      <Show when={props.dot} fallback={props.icon({ class: "size-4 shrink-0" })}>
        <span class={cn("size-2.5 shrink-0 rounded-full", props.dot)} aria-hidden="true" />
      </Show>
      <span class="truncate">{props.label}</span>
    </button>
  );
}

export default function NewRouteDialog(props: Props) {
  let dialog!: HTMLDialogElement;
  let form!: HTMLFormElement;
  let chips!: HTMLDivElement;

  const [title, setTitle] = createSignal("");
  const [slug, setSlug] = createSignal("");
  const [slugTouched, setSlugTouched] = createSignal(false);
  const [outcome, setOutcome] = createSignal("");
  const [layer, setLayer] = createSignal<string | null>(null);
  const [type, setType] = createSignal("core");
  const [origin, setOrigin] = createSignal("academic");
  const [requires, setRequires] = createSignal<string[]>([]);
  const [areas, setAreas] = createSignal<string[]>([]);
  const [menu, setMenu] = createSignal<Menu | null>(null);
  const [areaTab, setAreaTab] = createSignal(props.frameworks[0]?.id ?? "");

  const label = (list: Option[], value: string | null) =>
    list.find((o) => o.value === value)?.label;
  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  const ready = createMemo(
    () => title().trim() !== "" && slug() !== "" && outcome().trim() !== "" && layer() !== null,
  );

  const requiresLabel = createMemo(() => {
    const chosen = props.routes.filter((r) => requires().includes(r.id));
    if (chosen.length === 0) return "Requisitos";
    if (chosen.length === 1) return `Requiere ${chosen[0]!.title}`;
    return `Requiere ${chosen.length}`;
  });
  const areasLabel = createMemo(() => {
    const codes = areas().map((a) => a.split(":")[1]);
    if (codes.length === 0) return "Áreas";
    return codes.length <= 3 ? codes.join(", ") : `${codes.slice(0, 3).join(", ")} +${codes.length - 3}`;
  });

  // Requisitos elegidos que todavía están planeados: la ruta nueva iría antes que su base.
  const missing = createMemo(() =>
    props.routes.filter((r) => requires().includes(r.id) && r.planned),
  );
  const chosenIn = (frameworkId: string) =>
    areas().filter((a) => a.startsWith(`${frameworkId}:`)).length;

  const open = (m: Menu) => setMenu(menu() === m ? null : m);
  const close = () => dialog.close();

  onSettled(() => {
    // Escape cierra primero el menú abierto, no el modal.
    const onCancel = (e: Event) => {
      if (menu()) {
        e.preventDefault();
        setMenu(null);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (menu() && !chips.contains(e.target as Node)) setMenu(null);
    };
    dialog.addEventListener("cancel", onCancel);
    document.addEventListener("pointerdown", onPointerDown);
    // Tras "Crear otra" el servidor vuelve con ?nueva y el modal se abre solo.
    const url = new URL(location.href);
    if (url.searchParams.has("nueva")) {
      url.searchParams.delete("nueva");
      history.replaceState(null, "", url);
      dialog.showModal();
    }
    return () => {
      dialog.removeEventListener("cancel", onCancel);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  });

  // El contenido se pasa como función para que se cree dentro de <Command>.
  const popover = (
    content: () => JSX.Element,
    placeholder: string,
    {
      wide = false,
      end = false,
      header,
    }: { wide?: boolean; end?: boolean; header?: () => JSX.Element } = {},
  ) => (
    <div
      class={cn(
        "absolute top-full z-50 mt-1 overflow-hidden rounded-lg border border-border bg-popover shadow-(--shadow-float)",
        wide ? "w-[26rem]" : "w-80",
        end ? "right-0" : "left-0",
      )}
    >
      {header?.()}
      <Command loop filter={filter}>
        <CommandInput placeholder={placeholder} autofocus />
        <CommandList class="max-h-[min(40rem,70vh)] overscroll-contain">
          <CommandEmpty>Nada coincide.</CommandEmpty>
          {content()}
        </CommandList>
      </Command>
    </div>
  );

  const single = (list: Option[], current: string | null, set: (v: string) => void) => (
    <CommandGroup class="shrink-0">
      {list.map((o) => (
        <CommandItem
          value={o.value}
          keywords={[o.label, o.hint ?? ""]}
          checked={current === o.value}
          onSelect={() => {
            set(o.value);
            setMenu(null);
          }}
        >
          <Show when={o.dot}>
            <span class={cn("size-2 shrink-0 rounded-full", o.dot)} aria-hidden="true" />
          </Show>
          <span class="flex flex-col">
            <span>{o.label}</span>
            <Show when={o.hint}>
              <span class="text-xs text-muted-foreground">{o.hint}</span>
            </Show>
          </span>
        </CommandItem>
      ))}
    </CommandGroup>
  );

  return (
    <dialog
      ref={dialog}
      id={props.id}
      aria-label="Nueva ruta"
      class="mx-auto mt-[12vh] mb-auto w-[calc(100%-2rem)] max-w-3xl overflow-visible rounded-2xl bg-popover p-0 text-sm text-popover-foreground shadow-(--shadow-float) ring-1 ring-foreground/10 backdrop:bg-black/50"
    >
      <form
        ref={form}
        method="post"
        onKeyDown={(e) => {
          if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && ready()) {
            e.preventDefault();
            form.requestSubmit();
          }
        }}
      >
        <input type="hidden" name="intent" value="create" />
        <input type="hidden" name="layer" value={layer() ?? ""} />
        <input type="hidden" name="type" value={type()} />
        <input type="hidden" name="origin" value={origin()} />
        {requires().map((id) => (
          <input type="hidden" name="requires" value={id} />
        ))}
        {areas().map((key) => (
          <input type="hidden" name="area" value={key} />
        ))}

        <div class="flex items-center justify-between gap-4 px-6 pt-5">
          <p class="flex items-center gap-1.5 text-sm">
            <span class="rounded-md bg-muted px-2 py-0.5 text-sm font-medium text-muted-foreground">Currículum</span>
            <ChevronRightIcon class="size-4 text-muted-foreground" aria-hidden="true" />
            <span class="font-medium">Nueva ruta</span>
          </p>
          <button
            type="button"
            onClick={close}
            aria-label="Cerrar"
            class="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <XIcon class="size-4" aria-hidden="true" />
          </button>
        </div>

        <div class="flex flex-col gap-2 px-6 pt-5 pb-3">
          <input
            name="title"
            required
            autofocus
            autocomplete="off"
            placeholder="Título de la ruta"
            aria-label="Título"
            value={title()}
            onInput={(e) => {
              setTitle(e.currentTarget.value);
              if (!slugTouched()) setSlug(slugify(e.currentTarget.value));
            }}
            class="w-full bg-transparent text-2xl font-semibold tracking-tight outline-none placeholder:text-muted-foreground/50"
          />
          <label class="flex items-center font-mono text-sm text-muted-foreground">
            <span>/rutas/</span>
            <input
              name="slug"
              required
              autocomplete="off"
              pattern="[a-z0-9]+(-[a-z0-9]+)*"
              placeholder="slug"
              aria-label="Slug"
              value={slug()}
              onInput={(e) => {
                setSlugTouched(true);
                setSlug(e.currentTarget.value);
              }}
              class="min-w-0 flex-1 bg-transparent text-foreground/80 outline-none placeholder:text-muted-foreground/50"
            />
          </label>
          <textarea
            name="outcome"
            required
            rows={4}
            placeholder="Resultado: qué sabe hacer quien termina la ruta…"
            aria-label="Resultado"
            value={outcome()}
            onInput={(e) => setOutcome(e.currentTarget.value)}
            class="mt-3 w-full resize-none bg-transparent text-base leading-relaxed outline-none placeholder:text-muted-foreground/50"
          />
        </div>

        <div ref={chips} class="flex flex-wrap items-center gap-2 px-6 pb-5">
          <div class="relative">
            <Chip
              icon={LayersIcon}
              label={label(props.layers, layer()) ?? "Capa"}
              empty={layer() === null}
              open={menu() === "layer"}
              onClick={() => open("layer")}
            />
            <Show when={menu() === "layer"}>{popover(() => single(props.layers, layer(), setLayer), "Capa…")}</Show>
          </div>
          <div class="relative">
            <Chip
              icon={ShapesIcon}
              dot={props.typeDots[type()]}
              label={label(props.types, type()) ?? "Tipo"}
              empty={false}
              open={menu() === "type"}
              onClick={() => open("type")}
            />
            <Show when={menu() === "type"}>{popover(() => single(props.types, type(), setType), "Tipo…")}</Show>
          </div>
          <div class="relative">
            <Chip
              icon={LandmarkIcon}
              label={label(props.origins, origin()) ?? "Origen"}
              empty={false}
              open={menu() === "origin"}
              onClick={() => open("origin")}
            />
            <Show when={menu() === "origin"}>{popover(() => single(props.origins, origin(), setOrigin), "Origen…")}</Show>
          </div>
          <div class="relative">
            <Chip
              icon={GitForkIcon}
              label={requiresLabel()}
              empty={requires().length === 0}
              open={menu() === "requires"}
              onClick={() => open("requires")}
            />
            <Show when={menu() === "requires"}>
              {popover(
                () => props.routes.length === 0 ? (
                  <p class="px-3 py-4 text-xs text-muted-foreground">Todavía no hay otras rutas.</p>
                ) : (
                  <CommandGroup class="shrink-0">
                    {props.routes.map((r) => (
                      <CommandItem
                        value={r.id}
                        keywords={[r.title]}
                        checked={requires().includes(r.id)}
                        onSelect={() => setRequires((list) => toggle(list, r.id))}
                      >
                        <span class={cn("size-2 shrink-0 rounded-full", props.typeDots[r.type])} aria-hidden="true" />
                        <span class="min-w-0 flex-1 truncate">{r.title}</span>
                        <span class="flex shrink-0 items-center gap-2">
                          <Show when={r.planned}>
                            <span class="text-xs text-muted-foreground">planeada</span>
                          </Show>
                          <span class="type-data text-muted-foreground">n{r.level}</span>
                        </span>
                      </CommandItem>
                    ))}
                  </CommandGroup>
                ),
                "Rutas que hay que haber hecho antes…",
                { wide: true },
              )}
            </Show>
          </div>
          <div class="relative">
            <Chip
              icon={LibraryIcon}
              label={areasLabel()}
              empty={areas().length === 0}
              open={menu() === "areas"}
              onClick={() => open("areas")}
            />
            <Show when={menu() === "areas"}>
              {popover(
                () => {
                  const f = props.frameworks.find((x) => x.id === areaTab());
                  if (!f) return null;
                  return (
                    <CommandGroup class="shrink-0">
                      {f.areas.map((a) => {
                        const key = `${f.id}:${a.code}`;
                        return (
                          <CommandItem
                            value={key}
                            keywords={[a.code, a.name]}
                            checked={areas().includes(key)}
                            onSelect={() => setAreas((list) => toggle(list, key))}
                          >
                            <span class="w-9 shrink-0 type-data text-muted-foreground">{a.code}</span>
                            <span class="min-w-0 flex-1 truncate">{a.name}</span>
                            <span
                              class={cn(
                                "shrink-0 text-xs",
                                !a.routes ? "text-chart-1" : "text-muted-foreground",
                              )}
                            >
                              {!a.routes ? "sin cubrir" : a.routes === 1 ? "1 ruta" : `${a.routes} rutas`}
                            </span>
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  );
                },
                "Buscar área…",
                {
                  wide: true,
                  end: true,
                  header: () => (
                    <div role="tablist" aria-label="Framework" class="flex gap-1 border-b border-border p-1">
                      {props.frameworks.map((f) => (
                        <button
                          type="button"
                          role="tab"
                          aria-selected={areaTab() === f.id ? "true" : "false"}
                          onClick={() => setAreaTab(f.id)}
                          class={cn(
                            "flex h-8 flex-1 items-center justify-center gap-2 rounded-md text-sm font-medium transition-colors",
                            areaTab() === f.id
                              ? "bg-muted text-foreground"
                              : "text-muted-foreground hover:bg-muted/50 hover:text-foreground",
                          )}
                        >
                          {f.label}
                          <Show when={chosenIn(f.id) > 0}>
                            <span class="rounded bg-primary px-1.5 type-data text-primary-foreground">{chosenIn(f.id)}</span>
                          </Show>
                        </button>
                      ))}
                    </div>
                  ),
                },
              )}
            </Show>
          </div>
        </div>

        <Show when={missing().length > 0}>
          <p class="mx-6 mb-4 rounded-lg border border-chart-1/40 bg-chart-1/10 px-3 py-2 text-sm">
            Vas antes de tu base: {missing().map((r) => r.title).join(", ")}{" "}
            {missing().length === 1 ? "todavía está planeada" : "todavía están planeadas"}.
          </p>
        </Show>

        <div class="flex items-center justify-between gap-4 border-t border-border px-6 py-4">
          <p class="hidden type-caption text-muted-foreground sm:block">
            <kbd class="rounded border border-border px-1 font-sans">Ctrl</kbd>{" "}
            <kbd class="rounded border border-border px-1 font-sans">↵</kbd> para crear
          </p>
          <div class="ml-auto flex items-center gap-3">
            <label class="flex cursor-pointer items-center gap-2 type-caption text-muted-foreground select-none">
              <input type="checkbox" name="more" value="1" class="peer sr-only" />
              <span class="relative h-4 w-7 rounded-full bg-muted ring-1 ring-border transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring/50 after:absolute after:top-0.5 after:left-0.5 after:size-3 after:rounded-full after:bg-foreground/70 after:transition-transform peer-checked:after:translate-x-3 peer-checked:after:bg-primary-foreground" aria-hidden="true" />
              Crear otra
            </label>
            <button
              type="submit"
              disabled={!ready()}
              title={ready() ? undefined : "Faltan el título, el resultado o la capa."}
              class="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:bg-primary/90 disabled:opacity-40"
            >
              Crear ruta
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
}
