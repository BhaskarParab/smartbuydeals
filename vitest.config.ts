import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
  },
  resolve: {
    alias: [
      { find: "@", replacement: path.resolve(__dirname, "./src") },
      { find: /^@\/data\/(.+)$/, replacement: path.resolve(__dirname, "./data/$1") },
      { find: "@/data", replacement: path.resolve(__dirname, "./data") },
    ],
  },
});
