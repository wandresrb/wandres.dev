/** @jsxImportSource @solidjs/web */
import { cn } from "cn";
import { For, Show, omit } from "solid-js";
import { createMemo } from "@lib/reactivo";
import type { JSX } from "@solidjs/web";
import { fieldVariants, type FieldVariantsProps } from "../variants/field";
import { Label } from "./label";
import { Separator } from "./separator";

type Props = JSX.HTMLAttributes<HTMLDivElement>;

export function FieldSet(
  props: JSX.FieldsetHTMLAttributes<HTMLFieldSetElement>,
) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <fieldset
      data-slot="field-set"
      class={cn(
        "flex flex-col gap-4 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3",
        local.class,
      )}
      {...rest}
    />
  );
}

export interface FieldLegendProps extends JSX.HTMLAttributes<HTMLLegendElement> {
  variant?: "legend" | "label";
}

export function FieldLegend(props: FieldLegendProps) {
  const local = props;
  const rest = omit(props, "class", "variant");
  return (
    <legend
      data-slot="field-legend"
      data-variant={local.variant ?? "legend"}
      class={cn(
        "mb-1.5 font-medium data-[variant=label]:text-sm data-[variant=legend]:text-base",
        local.class,
      )}
      {...rest}
    />
  );
}

export function FieldGroup(props: Props) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="field-group"
      class={cn(
        "group/field-group @container/field-group flex w-full flex-col gap-5 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4",
        local.class,
      )}
      {...rest}
    />
  );
}

export interface FieldProps extends Props, FieldVariantsProps {}

export function Field(props: FieldProps) {
  const local = props;
  const rest = omit(props, "class", "orientation");
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={local.orientation ?? "vertical"}
      class={cn(fieldVariants({ orientation: local.orientation }), local.class)}
      {...rest}
    />
  );
}

export function FieldContent(props: Props) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="field-content"
      class={cn(
        "group/field-content flex flex-1 flex-col gap-0.5 leading-snug",
        local.class,
      )}
      {...rest}
    />
  );
}

export function FieldLabel(props: JSX.LabelHTMLAttributes<HTMLLabelElement>) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <Label
      data-slot="field-label"
      class={cn(
        "group/field-label peer/field-label flex w-fit gap-2 leading-snug group-data-[disabled=true]/field:opacity-50 has-data-checked:border-primary/30 has-data-checked:bg-primary/5 has-[>[data-slot=field]]:rounded-lg has-[>[data-slot=field]]:border has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-muted/50 has-[>[data-slot=field]]:has-[:focus-visible]:border-ring has-[>[data-slot=field]]:has-[:focus-visible]:ring-3 has-[>[data-slot=field]]:has-[:focus-visible]:ring-ring/50 *:data-[slot=field]:p-2.5 dark:has-data-checked:border-primary/20 dark:has-data-checked:bg-primary/10",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col",
        local.class,
      )}
      {...rest}
    />
  );
}

export function FieldTitle(props: Props) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <div
      data-slot="field-label"
      class={cn(
        "flex w-fit items-center gap-2 text-sm font-medium group-data-[disabled=true]/field:opacity-50",
        local.class,
      )}
      {...rest}
    />
  );
}

export function FieldDescription(
  props: JSX.HTMLAttributes<HTMLParagraphElement>,
) {
  const local = props;
  const rest = omit(props, "class");
  return (
    <p
      data-slot="field-description"
      class={cn(
        "text-left text-sm leading-normal font-normal text-muted-foreground group-has-data-horizontal/field:text-balance [[data-variant=legend]+&]:-mt-1.5",
        "last:mt-0 nth-last-2:-mt-1",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        local.class,
      )}
      {...rest}
    />
  );
}

export function FieldSeparator(props: Props) {
  const local = props;
  const rest = omit(props, "class", "children");
  return (
    <div
      data-slot="field-separator"
      data-content={Boolean(local.children)}
      class={cn(
        "relative -my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2",
        local.class,
      )}
      {...rest}
    >
      <Separator class="absolute inset-0 top-1/2" />
      <Show when={local.children}>
        <span
          class="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
          data-slot="field-separator-content"
        >
          {local.children}
        </span>
      </Show>
    </div>
  );
}

export interface FieldErrorProps extends Props {
  errors?: Array<{ message?: string } | undefined>;
}

export function FieldError(props: FieldErrorProps) {
  const local = props;
  const rest = omit(props, "class", "children", "errors");
  const messages = createMemo(() => {
    const unique = new Map<string, true>();
    for (const error of local.errors ?? []) {
      if (error?.message) unique.set(error.message, true);
    }
    return [...unique.keys()];
  });
  const visible = () => Boolean(local.children) || messages().length > 0;
  return (
    <Show when={visible()}>
      <div
        role="alert"
        data-slot="field-error"
        class={cn("text-sm font-normal text-destructive", local.class)}
        {...rest}
      >
        <Show
          when={local.children}
          fallback={
            <Show when={messages().length > 1} fallback={messages()[0]}>
              <ul class="ml-4 flex list-disc flex-col gap-1">
                <For each={messages()}>{(message) => <li>{message}</li>}</For>
              </ul>
            </Show>
          }
        >
          {local.children}
        </Show>
      </div>
    </Show>
  );
}
