import { PRACTICE, PROGRESS, REVIEW } from "@lib/app-paths";

export type AppSection = "repaso" | "progreso" | "practicar";

export interface AppLink {
  id: AppSection;
  name: string;
  href: string;
}

export const appLinks: AppLink[] = [
  { id: "repaso", name: "Repaso", href: REVIEW },
  { id: "progreso", name: "Progreso", href: PROGRESS },
  { id: "practicar", name: "Practicar", href: PRACTICE },
];
