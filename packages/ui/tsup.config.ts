import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  outDir: "dist",
  format: ["esm", "cjs"],
  dts: { respectExternal: true },
  clean: true,
  minify: true,
  splitting: true,
  treeshake: true,
  external: ["react", "react-dom", "@plane/types", "@plane/utils", "@plane/constants"],
  injectStyle: true,
});
