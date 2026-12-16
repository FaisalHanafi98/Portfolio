#!/usr/bin/env node
// Snapshot the local Spring Boot API into static JSON for Cloudflare Pages.
//
// Usage (with the dev backend running on its default port):
//   node scripts/snapshot-api.mjs
//   node scripts/snapshot-api.mjs http://localhost:8081/api/v1
//
// Writes frontend/src/api/snapshots/v1/{health,status,projects,skills,experience}.json,
// projects/<slug>.json and analytics/summary.json. The static Cloudflare build
// bundles these snapshots into the JavaScript output (see src/api/client.ts) so
// the site runs without a server or any /api network requests.
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const base = (process.argv[2] || 'http://localhost:8081/api/v1').replace(/\/$/, '');
const outDir = resolve(process.argv[3] || join(here, '..', 'src', 'api', 'snapshots', 'v1'));

async function get(path) {
  const response = await fetch(`${base}${path}`, { headers: { Accept: 'application/json' } });
  if (!response.ok) {
    throw new Error(`GET ${path} failed with HTTP ${response.status}`);
  }
  return response.json();
}

async function save(relativePath, data) {
  const file = join(outDir, relativePath);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
  console.log(`wrote ${relativePath}`);
}

const [health, status, analytics, projects, skills, experience] = await Promise.all([
  get('/health'),
  get('/status'),
  get('/analytics/summary'),
  get('/projects'),
  get('/skills'),
  get('/experience'),
]);

await save('health.json', health);
// The static host has no live JVM or GitHub poller; label the snapshot honestly.
if (status?.data) {
  status.data.revision = 'static-snapshot';
}
await save('status.json', status);
await save('analytics/summary.json', analytics);
await save('projects.json', projects);
await save('skills.json', skills);
await save('experience.json', experience);

for (const project of projects.data ?? []) {
  if (!project.slug) continue;
  await save(`projects/${project.slug}.json`, await get(`/projects/${project.slug}`));
}

console.log(`Snapshot complete: ${outDir}`);
