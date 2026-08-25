import { createServer } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

async function startDev() {
  const scriptsDir = path.resolve(process.cwd(), 'src/scripts');
  const availableScripts = fs.existsSync(scriptsDir)
    ? fs.readdirSync(scriptsDir).filter((file) => {
        const fullPath = path.join(scriptsDir, file);
        return fs.statSync(fullPath).isDirectory() && fs.existsSync(path.join(fullPath, 'main.ts'));
      })
    : [];

  if (availableScripts.length === 0) {
    console.error('No scripts found under src/scripts/');
    process.exit(1);
  }

  // Get script name from CLI arguments (e.g. `pnpm dev douban-book-filename`)
  const args = process.argv.slice(2).filter((arg) => !arg.startsWith('-'));
  let target = args[0] || process.env.TARGET_SCRIPT;

  if (!target) {
    target = availableScripts[0];
    console.log(`ℹ️ No script specified. Defaulting to script: "${target}"`);
    console.log(`💡 Tip: You can run "pnpm dev <script-name>" (Available: ${availableScripts.join(', ')})\n`);
  } else if (!availableScripts.includes(target)) {
    console.error(`❌ Script "${target}" not found. Available scripts: ${availableScripts.join(', ')}`);
    process.exit(1);
  }

  process.env.TARGET_SCRIPT = target;
  console.log(`🚀 Starting Vite dev server for [${target}]...`);

  const server = await createServer();
  await server.listen();
  server.printUrls();
}

startDev().catch((err) => {
  console.error('Failed to start dev server:', err);
  process.exit(1);
});
