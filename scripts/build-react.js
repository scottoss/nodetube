/**
 * Bundles the React client (client/index.jsx) into public/react/app.js.
 * Usage: node scripts/build-react.js [--watch]
 */
const esbuild = require('esbuild');
const path = require('path');
const fs = require('fs');

const watch = process.argv.includes('--watch');
const outdir = path.join(__dirname, '..', 'public', 'react');

const versionPlugin = {
  name: 'version-bump',
  setup(build) {
    build.onEnd(() => {
      fs.writeFileSync(path.join(outdir, 'version.txt'), String(Date.now()));
    });
  }
};

const options = {
  entryPoints: [path.join(__dirname, '..', 'client', 'index.jsx')],
  bundle: true,
  outfile: path.join(outdir, 'app.js'),
  jsx: 'automatic',
  format: 'iife',
  target: ['es2019'],
  sourcemap: watch ? 'inline' : false,
  logLevel: 'info',
  define: { 'process.env.NODE_ENV': '"development"' },
  plugins: [versionPlugin]
};

if (watch) {
  esbuild.context(options).then(ctx => ctx.watch());
  console.log('React client watching for changes…');
} else {
  esbuild.build(options).catch(() => process.exit(1));
}
