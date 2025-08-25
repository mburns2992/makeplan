import { defineConfig } from "tsup";

export default defineConfig((options) => ({
  entry: ["src/index.ts", "src/lib.ts"],
  outDir: "dist",
  format: ["esm", "cjs"],
  dts: true,
  clean: !options.watch,
  external: ["react", "react-dom"],
  injectStyle: true,
  splitting: true,
  treeshake: true,
  minify: true,
}));
