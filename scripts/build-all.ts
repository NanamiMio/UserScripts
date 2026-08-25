import { build } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

async function buildAll() {
  const scriptsDir = path.resolve(process.cwd(), 'src/scripts');
  if (!fs.existsSync(scriptsDir)) {
    console.error('No src/scripts directory found.');
    process.exit(1);
  }

  const scripts = fs.readdirSync(scriptsDir).filter((file) => {
    const fullPath = path.join(scriptsDir, file);
    return fs.statSync(fullPath).isDirectory() && fs.existsSync(path.join(fullPath, 'main.ts'));
  });

  if (scripts.length === 0) {
    console.warn('No scripts found in src/scripts/');
    return;
  }

  console.log(`🚀 Found ${scripts.length} script(s) to build: ${scripts.join(', ')}`);

  // Clean dist directory once before building all
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    fs.rmSync(distDir, { recursive: true, force: true });
  }
  fs.mkdirSync(distDir, { recursive: true });

  for (const script of scripts) {
    console.log(`\n📦 Building [${script}]...`);
    process.env.TARGET_SCRIPT = script;
    await build();
  }

  console.log('\n✨ All userscripts built successfully into dist/ !');
}

buildAll().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
