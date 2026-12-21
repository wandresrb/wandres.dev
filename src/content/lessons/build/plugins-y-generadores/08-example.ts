// Un generador minimo con la devkit de Nx
import { Tree, formatFiles, generateFiles } from "@nx/devkit";
import { join } from "path";

export default async function (tree: Tree, opciones: { nombre: string }) {
  generateFiles(tree, join(__dirname, "files"), `libs/${opciones.nombre}`, opciones);
  await formatFiles(tree);
}
