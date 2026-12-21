/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { omit } from "solid-js";
import type { JSX } from "@solidjs/web";

export function Table(props: JSX.HTMLAttributes<HTMLTableElement>) {
  const rest = omit(props, "class");
  return (
    <div data-slot="table-container" class="relative w-full overflow-x-auto">
      <table
        data-slot="table"
        class={cn("w-full caption-bottom text-sm", props.class)}
        {...rest}
      />
    </div>
  );
}

export function TableHeader(
  props: JSX.HTMLAttributes<HTMLTableSectionElement>,
) {
  const rest = omit(props, "class");
  return (
    <thead
      data-slot="table-header"
      class={cn("[&_tr]:border-b", props.class)}
      {...rest}
    />
  );
}

export function TableBody(props: JSX.HTMLAttributes<HTMLTableSectionElement>) {
  const rest = omit(props, "class");
  return (
    <tbody
      data-slot="table-body"
      class={cn("[&_tr:last-child]:border-0", props.class)}
      {...rest}
    />
  );
}

export function TableRow(props: JSX.HTMLAttributes<HTMLTableRowElement>) {
  const rest = omit(props, "class");
  return (
    <tr
      data-slot="table-row"
      class={cn(
        "border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted",
        props.class,
      )}
      {...rest}
    />
  );
}

export function TableHead(props: JSX.ThHTMLAttributes<HTMLTableCellElement>) {
  const rest = omit(props, "class");
  return (
    <th
      data-slot="table-head"
      class={cn(
        "h-10 px-3 text-left align-middle font-medium whitespace-nowrap text-muted-foreground",
        props.class,
      )}
      {...rest}
    />
  );
}

export function TableCell(props: JSX.TdHTMLAttributes<HTMLTableCellElement>) {
  const rest = omit(props, "class");
  return (
    <td
      data-slot="table-cell"
      class={cn("p-3 align-middle whitespace-nowrap", props.class)}
      {...rest}
    />
  );
}
