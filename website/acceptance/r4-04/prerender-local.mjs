// Legacy command intentionally runs the same Vite and prerender steps as npm run build.
import { build } from 'vite';
await build({build:{manifest:true}});
await import('../../scripts/prerender.mjs');
