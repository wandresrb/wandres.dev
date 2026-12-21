import logoUrl from "./logo.png";
// dev:   logoUrl === "/src/assets/logo.png"
// build: logoUrl === "/assets/logo.2f3a9c1b.png"

const img = document.createElement("img");
img.src = logoUrl;
