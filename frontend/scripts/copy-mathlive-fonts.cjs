/* Copy MathLive fonts into /public so they can be served reliably in Vite dev/build.
   This avoids font decode/CORS issues when MathLive tries to load fonts from bundled deps.
*/
const fs = require('fs');
const path = require('path');

function copyDir(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

const root = process.cwd();
const src = path.join(root, 'node_modules', 'mathlive', 'dist', 'fonts');
const dest = path.join(root, 'public', 'mathlive', 'fonts');

try {
  copyDir(src, dest);
  console.log('[postinstall] MathLive fonts copied to', dest);
} catch (err) {
  console.warn('[postinstall] Could not copy MathLive fonts:', err?.message || err);
}
