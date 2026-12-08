export function freshOnRestore(): void {
  window.addEventListener("pageshow", (event) => {
    if (
      event.persisted &&
      document.documentElement.hasAttribute("data-account")
    )
      location.reload();
  });
}
