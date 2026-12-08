export function enhanceCodeBlocks(
  root: ParentNode,
  announce: (message: string) => void = () => {},
): () => void {
  const cleanups: (() => void)[] = [];
  root.querySelectorAll<HTMLElement>("[data-code-block]").forEach((block) => {
    if (block.dataset.codeEnhanced !== undefined) return;
    block.dataset.codeEnhanced = "";
    let timer: number | undefined;

    const onClick = async (event: MouseEvent) => {
      const button = (event.target as Element | null)?.closest<HTMLElement>(
        "[data-code-action]",
      );
      if (!button || !block.contains(button)) return;

      if (button.dataset.codeAction === "line-numbers") {
        const visible = block.classList.toggle("has-line-numbers");
        button.setAttribute("aria-pressed", String(visible));
        button.setAttribute(
          "aria-label",
          visible ? "Ocultar números de línea" : "Mostrar números de línea",
        );
        return;
      }

      if (button.dataset.codeAction !== "copy") return;
      const code = block.querySelector("pre code");
      if (!code) return;
      const lines = Array.from(code.children).filter((child) =>
        child.classList.contains("line"),
      );
      const content = lines.length
        ? lines.map((line) => line.textContent ?? "").join("\n")
        : (code.textContent ?? "");
      try {
        await navigator.clipboard.writeText(content);
        const conIcono = button.querySelector("svg") !== null;
        if (conIcono) button.setAttribute("data-copied", "");
        else button.textContent = "Copiado";
        announce("Código copiado al portapapeles.");
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          if (conIcono) button.removeAttribute("data-copied");
          else button.textContent = "Copiar";
        }, 2000);
      } catch {
        announce("No se pudo copiar el código.");
      }
    };

    block.addEventListener("click", onClick);
    cleanups.push(() => {
      block.removeEventListener("click", onClick);
      window.clearTimeout(timer);
      delete block.dataset.codeEnhanced;
    });
  });
  return () => cleanups.forEach((cleanup) => cleanup());
}
