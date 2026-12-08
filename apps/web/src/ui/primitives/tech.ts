import {
  siAndroid,
  siApple,
  siAstro,
  siC,
  siCloudflare,
  siCmake,
  siCplusplus,
  siCss,
  siElm,
  siGit,
  siGithub,
  siGitlab,
  siGnubash,
  siHtml5,
  siJavascript,
  siJetpackcompose,
  siKotlin,
  siLinux,
  siLlvm,
  siLua,
  siNeovim,
  siRust,
  siSolid,
  siSwift,
  siTauri,
  siThreedotjs,
  siTypescript,
  siVim,
  siWebassembly,
  siWebgpu,
  siZig,
  type SimpleIcon,
} from "simple-icons";

export type TechGroup =
  | "Lenguajes"
  | "Web y gráficos"
  | "Sistemas y móvil"
  | "Herramientas"
  | "Cuentas y descarga";

export interface TechMark {
  title: string;
  group: TechGroup;
  icon?: SimpleIcon;
  via?: string;
  monogram?: string;
}

export const TECH = {
  rust: { title: "Rust", group: "Lenguajes", icon: siRust },
  cpp: { title: "C++", group: "Lenguajes", icon: siCplusplus },
  c: { title: "C", group: "Lenguajes", icon: siC },
  lua: { title: "Lua", group: "Lenguajes", icon: siLua },
  kotlin: { title: "Kotlin", group: "Lenguajes", icon: siKotlin },
  swift: { title: "Swift", group: "Lenguajes", icon: siSwift },
  typescript: { title: "TypeScript", group: "Lenguajes", icon: siTypescript },
  javascript: { title: "JavaScript", group: "Lenguajes", icon: siJavascript },
  zig: { title: "Zig", group: "Lenguajes", icon: siZig },
  elm: { title: "Elm", group: "Lenguajes", icon: siElm },

  html: { title: "HTML", group: "Web y gráficos", icon: siHtml5 },
  css: { title: "CSS", group: "Web y gráficos", icon: siCss },
  astro: { title: "Astro", group: "Web y gráficos", icon: siAstro },
  solid: { title: "Solid", group: "Web y gráficos", icon: siSolid },
  three: { title: "Three.js", group: "Web y gráficos", icon: siThreedotjs },
  webgpu: { title: "WebGPU", group: "Web y gráficos", icon: siWebgpu },
  wgsl: { title: "WGSL", group: "Web y gráficos", via: "webgpu" },
  webassembly: {
    title: "WebAssembly",
    group: "Web y gráficos",
    icon: siWebassembly,
  },

  linux: { title: "Linux", group: "Sistemas y móvil", icon: siLinux },
  cloudflare: {
    title: "Cloudflare",
    group: "Sistemas y móvil",
    icon: siCloudflare,
  },
  tauri: { title: "Tauri", group: "Sistemas y móvil", icon: siTauri },
  android: { title: "Android", group: "Sistemas y móvil", icon: siAndroid },
  compose: {
    title: "Jetpack Compose",
    group: "Sistemas y móvil",
    icon: siJetpackcompose,
  },
  ios: { title: "iOS", group: "Sistemas y móvil", icon: siApple },
  swiftui: { title: "SwiftUI", group: "Sistemas y móvil", via: "swift" },
  tca: {
    title: "The Composable Architecture",
    group: "Sistemas y móvil",
    monogram: "TCA",
  },

  neovim: { title: "Neovim", group: "Herramientas", icon: siNeovim },
  vim: { title: "Vim", group: "Herramientas", icon: siVim },
  git: { title: "Git", group: "Herramientas", icon: siGit },
  bash: { title: "Bash", group: "Herramientas", icon: siGnubash },
  cmake: { title: "CMake", group: "Herramientas", icon: siCmake },
  llvm: { title: "LLVM", group: "Herramientas", icon: siLlvm },

  github: { title: "GitHub", group: "Cuentas y descarga", icon: siGithub },
  gitlab: { title: "GitLab", group: "Cuentas y descarga", icon: siGitlab },
  macos: { title: "macOS", group: "Cuentas y descarga", icon: siApple },
} satisfies Record<string, TechMark>;

export type TechId = keyof typeof TECH;

export function techIcon(id: TechId): SimpleIcon | undefined {
  const mark: TechMark = TECH[id];
  if (mark.icon) return mark.icon;
  return mark.via ? techIcon(mark.via as TechId) : undefined;
}
