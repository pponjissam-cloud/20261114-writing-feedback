/// 내 PC 전용: 더블클릭으로 여는 HTML 파일 하나로 빌드 (npm run build:single → dist-single/빨간펜-에세이-코치.html)
import { defineConfig, mergeConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import base from "./vite.config";

const { build: _build, test: _test, ...rest } = base;

export default mergeConfig(rest, defineConfig({
  base: "./",
  plugins: [viteSingleFile({ removeViteModuleLoader: true })],
  build: { outDir: "dist-single", emptyOutDir: true, chunkSizeWarningLimit: 3000, assetsInlineLimit: 100_000_000, cssCodeSplit: false },
}));
