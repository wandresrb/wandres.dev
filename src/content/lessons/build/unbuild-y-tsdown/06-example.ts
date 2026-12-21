// build.config.ts con una entrada mkdist sin bundle
import { defineBuildConfig } from "unbuild";

export default defineBuildConfig({
  entries: [
    { builder: "mkdist", input: "src", outDir: "dist" },
  ],
  declaration: true,
});
