/** @jsxImportSource @solidjs/web */
import { For } from "solid-js";

export function inlineParts(text: string) {
  const parts = text.split("`");
  if (parts.length % 2 === 0) return [{ code: false, text }];
  return parts
    .map((part, i) => ({ code: i % 2 === 1, text: part }))
    .filter((part) => part.text);
}

export function promptParts(prompt: string) {
  return prompt
    .split(/```[a-z]*\n?/)
    .map((text, i) => ({ code: i % 2 === 1, text: text.replace(/\n$/, "") }))
    .filter((part) => part.text.trim());
}

export function Enunciado(props: { prompt: string }) {
  return (
    <For each={promptParts(props.prompt)}>
      {(part) =>
        part.code ? (
          <pre class="overflow-x-auto rounded-md bg-muted p-3 font-mono text-sm font-normal">
            {part.text}
          </pre>
        ) : (
          <p class="whitespace-pre-line">
            <CodigoEnLinea texto={part.text} />
          </p>
        )
      }
    </For>
  );
}

export default function CodigoEnLinea(props: { texto: string }) {
  return (
    <For each={inlineParts(props.texto)}>
      {(part) =>
        part.code ? (
          <code class="font-mono text-[0.92em]">{part.text}</code>
        ) : (
          part.text
        )
      }
    </For>
  );
}
