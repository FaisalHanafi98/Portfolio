// True for the Cloudflare Pages build (`npm run build:static`), which loads
// `.env.static` and serves every read from bundled JSON snapshots.
export const IS_STATIC_DATA = import.meta.env.VITE_STATIC_DATA === 'true';
