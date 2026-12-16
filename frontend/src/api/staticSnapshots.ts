// Build-time API snapshots for the static Cloudflare Pages build. Every JSON
// file under `./snapshots/v1` is bundled into the JavaScript output, so the
// static site never calls `/api/*` over the network.
const snapshots = import.meta.glob('./snapshots/v1/**/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

export function staticSnapshot<T>(path: string): T {
  const key = `./snapshots/v1/${path}.json`;
  if (!(key in snapshots)) {
    throw new Error(`Missing static API snapshot: ${path}`);
  }
  return snapshots[key] as T;
}
