/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import {
  createContext,
  createEffect,
  createMemo,
  createSignal,
  createUniqueId,
  omit,
  onSettled,
  Show,
  useContext,
  type Accessor,
} from "solid-js";
import type { JSX } from "@solidjs/web";
import { dataAttrs } from "../primitives/attrs";
import { createControllable } from "../primitives/controllable";
import { callHandler } from "../primitives/handlers";
import { stepIndex } from "../primitives/roving";
import { score } from "../primitives/score";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  type DialogProps,
} from "./dialog";
import { CheckIcon, SearchIcon } from "./icons";
import { InputGroup, InputGroupAddon } from "./input-group";
import { styled } from "./style";

type Filter = (value: string, search: string, keywords: string[]) => number;

interface Entry {
  value: string;
  score: Accessor<number>;
  disabled: () => boolean;
  el: HTMLElement;
}

interface CommandState {
  query: () => string;
  setQuery: (query: string) => void;
  highlighted: () => string | undefined;
  setHighlighted: (value: string | undefined) => void;
  filter: () => Filter;
  shouldFilter: () => boolean;
  entries: () => Entry[];
  register: (entry: Entry) => () => void;
  visible: () => Entry[];
  listId: string;
  itemId: (value: string) => string;
}

const CommandContext = createContext<CommandState | null>(null);

function useCommand(): CommandState {
  const state = useContext(CommandContext);
  if (!state) throw new Error("Las partes van dentro de Command");
  return state;
}

function order(a: Entry, b: Entry): number {
  const position = a.el.compareDocumentPosition(b.el);
  const sameParent = a.el.parentElement === b.el.parentElement;
  if (sameParent && b.score() !== a.score()) return b.score() - a.score();
  return position & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}

export interface CommandProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  "onChange"
> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  filter?: Filter;
  shouldFilter?: boolean;
  loop?: boolean;
}

export function Command(props: CommandProps) {
  const rest = omit(
    props,
    "class",
    "value",
    "defaultValue",
    "onValueChange",
    "filter",
    "shouldFilter",
    "loop",
    "onKeyDown",
  );
  const [query, setQuery] = createSignal("");
  const [highlighted, setHighlighted] = createControllable<string | undefined>(
    () => props.value,
    () => props.defaultValue,
    (value) => {
      if (value !== undefined) props.onValueChange?.(value);
    },
  );
  const [entries, setEntries] = createSignal<Entry[]>([]);
  const listId = createUniqueId();
  const visible = createMemo(() =>
    entries()
      .filter((entry) => entry.score() > 0 && !entry.disabled())
      .sort(order),
  );
  const state: CommandState = {
    query,
    setQuery,
    highlighted,
    setHighlighted,
    filter: () => props.filter ?? score,
    shouldFilter: () => props.shouldFilter ?? true,
    entries,
    register: (entry) => {
      setEntries((list) => [...list, entry]);
      return () => setEntries((list) => list.filter((e) => e !== entry));
    },
    visible,
    listId,
    itemId: (value) => `${listId}-${value.replace(/\W+/g, "-")}`,
  };

  createEffect(
    () => ({ query: query(), list: visible(), current: highlighted() }),
    (next, previous) => {
      if (previous?.query === next.query && previous.list === next.list) {
        return;
      }
      if (!next.list.some((entry) => entry.value === next.current)) {
        setHighlighted(next.list[0]?.value);
      }
    },
  );

  const move = (key: string) => {
    const list = visible();
    const index = list.findIndex((entry) => entry.value === highlighted());
    const next = stepIndex(index, list.length, key, {
      orientation: "vertical",
      loop: props.loop ?? false,
    });
    if (next === undefined) return false;
    const target = list[next];
    if (!target) return false;
    setHighlighted(target.value);
    target.el.scrollIntoView({ block: "nearest" });
    return true;
  };

  const navigate = (event: KeyboardEvent) => {
    if (event.key === "Enter") {
      const current = visible().find((entry) => entry.value === highlighted());
      if (!current) return;
      event.preventDefault();
      current.el.click();
      return;
    }
    if (move(event.key)) event.preventDefault();
  };

  return (
    <CommandContext value={state}>
      <div
        data-slot="command"
        class={cn(
          "flex size-full flex-col overflow-hidden rounded-xl! bg-popover p-1 text-popover-foreground",
          props.class,
        )}
        {...rest}
        onKeyDown={(event) => {
          navigate(event);
          callHandler(props.onKeyDown, event);
        }}
      />
    </CommandContext>
  );
}

export interface CommandDialogProps extends DialogProps {
  title?: string;
  description?: string;
  class?: string;
  showCloseButton?: boolean;
}

export function CommandDialog(props: CommandDialogProps) {
  const rest = omit(
    props,
    "title",
    "description",
    "class",
    "showCloseButton",
    "children",
  );
  return (
    <Dialog {...rest}>
      <DialogContent
        class={cn(
          "top-1/3 translate-y-0 overflow-hidden rounded-xl! p-0",
          props.class,
        )}
        showCloseButton={props.showCloseButton ?? false}
      >
        <DialogHeader class="sr-only">
          <DialogTitle>{props.title ?? "Paleta de comandos"}</DialogTitle>
          <DialogDescription>
            {props.description ?? "Busca un comando para ejecutar"}
          </DialogDescription>
        </DialogHeader>
        {props.children}
      </DialogContent>
    </Dialog>
  );
}

export function CommandInput(props: JSX.InputHTMLAttributes<HTMLInputElement>) {
  const rest = omit(props, "class", "onInput");
  const command = useCommand();
  return (
    <div data-slot="command-input-wrapper" class="p-1 pb-0">
      <InputGroup class="h-8! rounded-lg! border-input/30 bg-input/30 shadow-none! *:data-[slot=input-group-addon]:pl-2!">
        <input
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={command.listId}
          aria-activedescendant={
            command.highlighted() === undefined
              ? undefined
              : command.itemId(command.highlighted()!)
          }
          autocomplete="off"
          autocorrect="off"
          spellcheck="false"
          data-slot="command-input"
          class={cn(
            "w-full text-sm outline-hidden disabled:cursor-not-allowed disabled:opacity-50",
            props.class,
          )}
          value={command.query()}
          {...rest}
          onInput={(event) => {
            command.setQuery(event.currentTarget.value);
            callHandler(props.onInput, event);
          }}
        />
        <InputGroupAddon>
          <SearchIcon class="size-4 shrink-0 opacity-50" />
        </InputGroupAddon>
      </InputGroup>
    </div>
  );
}

export function CommandList(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  const command = useCommand();
  return (
    <div
      id={command.listId}
      role="listbox"
      data-slot="command-list"
      class={cn(
        "no-scrollbar flex max-h-72 scroll-py-1 flex-col overflow-x-hidden overflow-y-auto outline-none",
        props.class,
      )}
      {...rest}
    />
  );
}

export function CommandEmpty(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  const command = useCommand();
  return (
    <Show when={command.entries().length > 0 && command.visible().length === 0}>
      <div
        role="presentation"
        data-slot="command-empty"
        class={cn("py-6 text-center text-sm", props.class)}
        {...rest}
      />
    </Show>
  );
}

export interface CommandGroupProps extends JSX.HTMLAttributes<HTMLDivElement> {
  heading?: JSX.Element;
}

export function CommandGroup(props: CommandGroupProps) {
  const rest = omit(props, "class", "heading", "children");
  const command = useCommand();
  const id = createUniqueId();
  let group!: HTMLDivElement;
  const [empty, setEmpty] = createSignal(false);
  createEffect(command.visible, (list) => {
    setEmpty(!list.some((entry) => group.contains(entry.el)));
  });
  return (
    <div
      ref={group}
      role="group"
      aria-labelledby={props.heading ? id : undefined}
      data-slot="command-group"
      hidden={empty()}
      class={cn(
        "flex flex-col overflow-hidden p-1 text-foreground **:[[cmdk-group-heading]]:px-2 **:[[cmdk-group-heading]]:py-1.5 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-medium **:[[cmdk-group-heading]]:text-muted-foreground",
        props.class,
      )}
      {...rest}
    >
      <Show when={props.heading}>
        <div id={id} cmdk-group-heading="" class="order-first">
          {props.heading}
        </div>
      </Show>
      {props.children}
    </div>
  );
}

export function CommandSeparator(props: JSX.HTMLAttributes<HTMLDivElement>) {
  const rest = omit(props, "class");
  return (
    <div
      role="separator"
      data-slot="command-separator"
      class={cn("-mx-1 h-px bg-border", props.class)}
      {...rest}
    />
  );
}

export interface CommandItemProps extends Omit<
  JSX.HTMLAttributes<HTMLDivElement>,
  "onSelect"
> {
  value: string;
  keywords?: string[];
  disabled?: boolean;
  checked?: boolean;
  onSelect?: (value: string) => void;
}

export function CommandItem(props: CommandItemProps) {
  const rest = omit(
    props,
    "class",
    "children",
    "value",
    "keywords",
    "disabled",
    "checked",
    "onSelect",
    "onPointerMove",
    "onClick",
  );
  const command = useCommand();
  let el!: HTMLDivElement;
  const itemScore = createMemo(() =>
    command.shouldFilter() && command.query()
      ? command.filter()(props.value, command.query(), props.keywords ?? [])
      : 1,
  );
  onSettled(() =>
    command.register({
      value: props.value,
      score: itemScore,
      disabled: () => props.disabled ?? false,
      el,
    }),
  );
  const selected = () => command.highlighted() === props.value;
  return (
    <div
      ref={[
        (node) => {
          el = node;
        },
        styled(() => ({ order: -Math.round(itemScore() * 1000) })),
      ]}
      id={command.itemId(props.value)}
      role="option"
      aria-selected={selected() ? "true" : "false"}
      aria-disabled={props.disabled ? "true" : undefined}
      data-slot="command-item"
      data-value={props.value}
      data-disabled={props.disabled ? "true" : undefined}
      data-checked={props.checked ? "true" : undefined}
      hidden={itemScore() === 0}
      class={cn(
        "group/command-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none in-data-[slot=dialog-content]:rounded-lg! data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50 data-selected:bg-muted data-selected:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-selected:*:[svg]:text-foreground",
        props.class,
      )}
      {...dataAttrs({ selected: selected() })}
      {...rest}
      onPointerMove={(event) => {
        if (!props.disabled) command.setHighlighted(props.value);
        callHandler(props.onPointerMove, event);
      }}
      onClick={(event) => {
        if (!props.disabled) props.onSelect?.(props.value);
        callHandler(props.onClick, event);
      }}
    >
      {props.children}
      <CheckIcon class="ml-auto opacity-0 group-has-data-[slot=command-shortcut]/command-item:hidden group-data-[checked=true]/command-item:opacity-100" />
    </div>
  );
}

export function CommandShortcut(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return (
    <span
      data-slot="command-shortcut"
      class={cn(
        "ml-auto text-xs tracking-widest text-muted-foreground group-data-selected/command-item:text-foreground",
        props.class,
      )}
      {...rest}
    />
  );
}
