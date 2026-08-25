import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';
import path from 'node:path';
import fs from 'node:fs';

export default defineConfig(async () => {
  const target = process.env.TARGET_SCRIPT || 'book-filename';
  const scriptDir = path.resolve(__dirname, `src/scripts/${target}`);

  if (!fs.existsSync(scriptDir)) {
    throw new Error(`Script directory not found for: "${target}" at ${scriptDir}`);
  }

  const metaPath = path.resolve(scriptDir, 'meta.ts');
  if (!fs.existsSync(metaPath)) {
    throw new Error(`Missing meta.ts for script "${target}" at ${metaPath}`);
  }

  const metaModule = await import(metaPath);
  const userscriptMeta = metaModule.meta || metaModule.default;

  return {
    plugins: [
      monkey({
        entry: `src/scripts/${target}/main.ts`,
        userscript: userscriptMeta,
        build: {
          fileName: `${target}.user.js`,
        },
      }),
    ],
    build: {
      outDir: path.resolve(__dirname, 'dist'),
      emptyOutDir: false,
    },
  };
});
