import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/server.ts"],
  format: ["esm", "cjs"],
  dts: true,
  noExternal: ["@plane/editor", "@plane/editor/lib"],
  external: ["@plane/ui", "@plane/utils", "@plane/hooks"],

  splitting: false,
  sourcemap: true,
  minify: false,
  target: "node18",
  outDir: "dist",
  env: {
    NODE_ENV: process.env.NODE_ENV || "development",
  },
});
