import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
// Preserve the ordinary application build's migration step. A narrowly scoped
// SEO release can explicitly skip it because no schema or protocol files change.
if (process.env.PROTEXT_SEO_ONLY_BUILD === '1') {
  console.log('[seo] Metadata-only release: database migrations skipped');
} else {
  const migration = spawnSync('npm', ['run', 'db:migrate'], { stdio: 'inherit' });
  if (migration.status !== 0) process.exit(migration.status ?? 1);
}
const build = spawnSync(process.execPath, [fileURLToPath(new URL('../node_modules/next/dist/bin/next', import.meta.url)), 'build'], { stdio: 'inherit' });
process.exit(build.status ?? 1);
